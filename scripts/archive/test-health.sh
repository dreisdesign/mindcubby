#!/bin/bash
# test-health.sh
# Archived: legacy check from a backend-hosting setup.
# MindCubby is currently static-only and does not expose /api/health-check.

DOMAIN="${1:-https://mindcubby.com}"

echo "🏥 Testing MindCubby health check..."
echo "Domain: $DOMAIN"
echo ""

# Run health check
RESPONSE=$(curl -sL -X GET "$DOMAIN/api/health-check")

echo "Response:"
echo "$RESPONSE" | jq '.' 2>/dev/null || echo "$RESPONSE"

# Parse response
if echo "$RESPONSE" | grep -q '"healthy":true'; then
    echo ""
    echo "✅ System is healthy!"
    exit 0
else
    echo ""
    echo "⚠️  System has issues - check details above"
    exit 1
fi
