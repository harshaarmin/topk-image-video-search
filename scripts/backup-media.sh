
#!/bin/bash

set -euo pipefail

NAMESPACE="topk"
IMAGE="public.ecr.aws/aws-cli/aws-cli:latest"
ENDPOINT="http://host.docker.internal:9000"
BUCKET="velero-backups"
REGION="us-east-1"

TIMESTAMP=$(date +"%Y%m%d-%H%M%S")
JOB_NAME="topk-media-backup-${TIMESTAMP}"
BACKUP_ID="backup-${TIMESTAMP}"

echo "======================================"
echo "       TOPK MEDIA BACKUP"
echo "======================================"
echo "Backup ID: ${BACKUP_ID}"

kubectl get pvc topk-media-pvc -n "$NAMESPACE" >/dev/null
kubectl get secret cloud-credentials -n "$NAMESPACE" >/dev/null

echo "Prerequisites verified."
echo "Creating backup Job..."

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
        - name: media-backup
          image: ${IMAGE}
          command: ["/bin/sh", "-c"]
          args:
            - |
              set -e

              FILE_COUNT=\$(find /source -type f | wc -l | tr -d ' ')

              if [ "\$FILE_COUNT" -eq 0 ]; then
                echo "ERROR: Source media directory is empty."
                exit 1
              fi

              echo "Source files found: \$FILE_COUNT"
              echo "Starting media backup..."

              aws s3 sync /source/ s3://${BUCKET}/topk-media/${BACKUP_ID}/assets/ \
                --endpoint-url ${ENDPOINT} \
                --region ${REGION}

              echo "Backup upload summary:"

              aws s3 ls s3://${BUCKET}/topk-media/${BACKUP_ID}/assets/ \
                --recursive --summarize \
                --endpoint-url ${ENDPOINT} \
                --region ${REGION}
          env:
            - name: AWS_DEFAULT_REGION
              value: "${REGION}"
            - name: AWS_EC2_METADATA_DISABLED
              value: "true"
          volumeMounts:
            - name: media
              mountPath: /source
              subPath: assets
              readOnly: true
            - name: credentials
              mountPath: /root/.aws
              readOnly: true
      volumes:
        - name: media
          persistentVolumeClaim:
            claimName: topk-media-pvc
        - name: credentials
          secret:
            secretName: cloud-credentials
            items:
              - key: cloud
                path: credentials
MANIFEST

echo "Waiting for backup Job..."

if ! kubectl wait \
  --for=condition=complete \
  "job/${JOB_NAME}" \
  -n "$NAMESPACE" \
  --timeout=30m; then
    echo "Backup failed. Inspecting Job..."
    kubectl describe job "$JOB_NAME" -n "$NAMESPACE"
    kubectl logs "job/${JOB_NAME}" -n "$NAMESPACE" || true
    exit 1
fi

echo ""
echo "Backup completed successfully."
kubectl logs "job/${JOB_NAME}" -n "$NAMESPACE"

echo ""
echo "Backup location:"
echo "s3://${BUCKET}/topk-media/${BACKUP_ID}/assets/"
