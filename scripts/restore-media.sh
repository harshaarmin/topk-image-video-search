
#!/bin/bash

set -euo pipefail

NAMESPACE="topk"
IMAGE="public.ecr.aws/aws-cli/aws-cli:latest"
ENDPOINT="http://host.docker.internal:9000"
BUCKET="velero-backups"
REGION="us-east-1"

if [[ $# -ne 2 ]]; then
    echo "Usage: $0 <backup-id> <destination-pvc>"
    echo "Example: $0 initial-backup-20261217 topk-media-new-restore-pvc"
    exit 1
fi

BACKUP_ID="$1"
RESTORE_PVC="$2"
JOB_NAME="topk-media-restore-$(date +%Y%m%d-%H%M%S)"
SOURCE="s3://${BUCKET}/topk-media/${BACKUP_ID}/assets/"

if [[ ! "$BACKUP_ID" =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]{0,62}$ ]]; then
    echo "ERROR: Invalid backup ID."
    exit 1
fi

if [[ ! "$RESTORE_PVC" =~ ^[a-z0-9]([-a-z0-9]*[a-z0-9])?$ ]]; then
    echo "ERROR: Invalid PVC name."
    exit 1
fi

echo "======================================"
echo "       TOPK MEDIA RESTORE"
echo "======================================"
echo "Backup ID: ${BACKUP_ID}"
echo "Destination PVC: ${RESTORE_PVC}"

kubectl get pvc "$RESTORE_PVC" -n "$NAMESPACE" >/dev/null
kubectl get secret cloud-credentials -n "$NAMESPACE" >/dev/null

PVC_STATUS=$(kubectl get pvc "$RESTORE_PVC" \
    -n "$NAMESPACE" -o jsonpath='{.status.phase}')

if [[ "$PVC_STATUS" != "Bound" && "$PVC_STATUS" != "Pending" ]]; then
    echo "ERROR: Unexpected PVC status: ${PVC_STATUS}"
    exit 1
fi

ACTIVE_MOUNTS=$(kubectl get pods -n "$NAMESPACE" -o json |
    jq -r --arg pvc "$RESTORE_PVC" '
      .items[]
      | select(.status.phase != "Succeeded" and .status.phase != "Failed")
      | select(any(.spec.volumes[]?;
          .persistentVolumeClaim.claimName? == $pvc))
      | .metadata.name
    ')

if [[ -n "$ACTIVE_MOUNTS" ]]; then
    echo "ERROR: PVC is currently mounted by:"
    echo "$ACTIVE_MOUNTS"
    echo "Use a fresh, unused recovery PVC."
    exit 1
fi

echo "Prerequisites verified."
echo "Creating restore Job..."

kubectl apply -f - <<MANIFEST
apiVersion: batch/v1
kind: Job
metadata:
  name: ${JOB_NAME}
  namespace: ${NAMESPACE}
spec:
  backoffLimit: 0
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: media-restore
          image: ${IMAGE}
          command: ["/bin/sh", "-c"]
          args:
            - |
              set -e

              echo "Checking backup contents..."

              SOURCE_OBJECTS=\$(aws s3 ls "${SOURCE}" --recursive \
                --endpoint-url ${ENDPOINT} \
                --region ${REGION})

              if [ -z "\$SOURCE_OBJECTS" ]; then
                echo "ERROR: Backup is empty or does not exist."
                exit 1
              fi

              echo "Starting media restore..."

              aws s3 sync "${SOURCE}" /restore/ \
                --endpoint-url ${ENDPOINT} \
                --region ${REGION}

              echo "Restore completed."
              echo "Restored file count:"
              find /restore -type f | wc -l

              echo "Restored storage usage:"
              du -sh /restore
          env:
            - name: AWS_DEFAULT_REGION
              value: "${REGION}"
            - name: AWS_EC2_METADATA_DISABLED
              value: "true"
          volumeMounts:
            - name: restore-media
              mountPath: /restore
            - name: credentials
              mountPath: /root/.aws
              readOnly: true
      volumes:
        - name: restore-media
          persistentVolumeClaim:
            claimName: ${RESTORE_PVC}
        - name: credentials
          secret:
            secretName: cloud-credentials
            items:
              - key: cloud
                path: credentials
MANIFEST

echo "Waiting for restore Job..."

if ! kubectl wait \
  --for=condition=complete \
  "job/${JOB_NAME}" \
  -n "$NAMESPACE" \
  --timeout=30m; then
    echo "Restore failed. Inspecting Job..."
    kubectl describe job "$JOB_NAME" -n "$NAMESPACE"
    kubectl logs "job/${JOB_NAME}" -n "$NAMESPACE" || true
    exit 1
fi

echo ""
echo "Restore Job completed."
kubectl logs "job/${JOB_NAME}" -n "$NAMESPACE"
