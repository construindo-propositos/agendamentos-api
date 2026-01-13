#!/bin/bash

BACKUP_DIR="/var/backups/postgresql"
DB_NAME="agendamentos_db"
DB_USER="agendamentos_user"
BACKUP_FILE="$BACKUP_DIR/$DB_NAME-$(date +%Y%m%d-%H%M%S).sql.gz"
RETENTION_DAYS=7

# Executar backup
pg_dump -U $DB_USER -h localhost $DB_NAME 2>/dev/null | gzip > $BACKUP_FILE

# Verificar sucesso
if [ $? -eq 0 ]; then
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] ✅ Backup criado: $BACKUP_FILE" >> /var/log/postgres-backup.log
  ls -lh $BACKUP_FILE
else
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] ❌ Erro no backup" >> /var/log/postgres-backup.log
  exit 1
fi

# Remover backups antigos (> 7 dias)
find $BACKUP_DIR -name "*.sql.gz" -mtime +$RETENTION_DAYS -delete

# Verificar tamanho total
TOTAL_SIZE=$(du -sh $BACKUP_DIR | cut -f1)
echo "[$(date '+%Y-%m-%d %H:%M:%S')] 📊 Tamanho total: $TOTAL_SIZE" >> /var/log/postgres-backup.log
