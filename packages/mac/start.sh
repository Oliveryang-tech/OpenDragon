#!/bin/bash

#################################################################################
# OpenDragon 
#################################################################################

# 
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# 
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

echo -e "${GREEN}🐉 OpenDragon ...${NC}"
echo ""

# 
if [ ! -f "$PROJECT_ROOT/.env" ] || ! grep -q "SETUP_COMPLETED=true" "$PROJECT_ROOT/.env" 2>/dev/null; then
    echo -e "${YELLOW}${NC}"
    echo -e "："
    echo ""
    echo -e "  ${CYAN}./packages/mac/install.sh${NC}"
    echo ""
    exit 1
fi

# 
PORT=$(grep "^PORT=" "$PROJECT_ROOT/.env" 2>/dev/null | cut -d'=' -f2)
PORT=${PORT:-8001}

# 
check_port() {
    lsof -i :$1 >/dev/null 2>&1
}

# 
while check_port $PORT; do
    echo -e "${YELLOW} $PORT ${NC}"
    PORT=$((PORT + 1))
done

echo -e ": ${CYAN}$PORT${NC}"
echo ""

# 
cd "$PROJECT_ROOT"
npx next dev --port "$PORT"
