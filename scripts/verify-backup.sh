
#!/bin/bash

set -euo pipefail

NAMESPACE="topk"
IMAGE="public.ecr.aws/aws-cli/aws-cli:latest"
ENDPOINT="http://host.docker.internal:9000"
BUCKET="velero-backups"
REGION="us-east-1"

if [[ $# -ne 1 ]]; then
    echo "Usage: $0 <backup-id>"
    exit 1
fi

BACKUP_ID="$1"

if [[ ! "$BACKUP_ID" =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]{0,62}$ ]]; then
    echo "ERROR: Invalid backup ID."
    exit 1
fi

JOB_NAME="topk-backup-verify-$(date +%Y%m%d-%H%M%S)"
SOURCE="s3://${BUCKET}/topk-media/${BACKUP_ID}/assets/"

echo "======================================"
echo "       TOPK BACKUP VERIFICATION"
echo "======================================"
echo "Backup ID: ${BACKUP_ID}"

kubectl get secret cloud-credentials -n "$NAMESPACE" >/dev/null

echo "Creating verification Job..."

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
        - name: verify
          image: ${IMAGE}
          command: ["/bin/sh", "-c"]
          args:
            - |
              set -e

              echo "Checking backup in RustFS..."

              aws s3 ls "${SOURCE}" \
                --recursive --summarize \
                --endpoint-url ${ENDPOINT} \
                --region ${REGION} \
                > /tmp/backup-summary.txt

              echo "Backup summary:"
              grep -E 'Total Objects:|Total Size:' /tmp/backup-summary.txt

              if ! grep -Eq 'Total Objects: [1-9][0-9]*' /tmp/backup-summary.txt; then
                echo "ERROR: Backup is empty."
                exit 1
              fi

              echo "Backup verification passed."
          env:
            - name: AWS_DEFAULT_REGION
              value: "${REGION}"
            - name: AWS_EC2_METADATA_DISABLED
              value: "true"
          volumeMounts:
            - name: credentials
              mountPath: /root/.aws
              readOnly: true
      volumes:
        - name: credentials
          secret:
            secretName: cloud-credentials
            items:
              - key: cloud
                path: credentials
MANIFEST

echo "Waiting for verification Job..."

if ! kubectl wait \
  --for=condition=complete \
  "job/${JOB_NAME}" \
  -n "$NAMESPACE" \
  --timeout=10m; then
    echo "Verification failed. Inspecting Job..."
    kubectl describe job "$JOB_NAME" -n "$NAMESPACE"
    kubectl logs "job/${JOB_NAME}" -n "$NAMESPACE" || true
    exit 1
fi

echo ""
echo "Backup verification completed."
kubectl logs "job/${JOB_NAME}" -n "$NAMESPACE"
