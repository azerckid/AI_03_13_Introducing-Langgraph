#!/bin/bash

# LangGraph API 테스트 스크립트
# 사용법: ./test-graph.sh

echo "🚀 LangGraph API 테스트"
echo ""

# 개발 서버가 실행 중인지 확인 (기본 포트 5173)
BASE_URL="${BASE_URL:-http://localhost:5173}"

echo "1️⃣ GET 요청으로 API 정보 확인..."
curl -s "$BASE_URL/api/graph" | jq '.' || curl -s "$BASE_URL/api/graph"
echo ""
echo ""

echo "2️⃣ POST 요청으로 그래프 실행..."
curl -X POST "$BASE_URL/api/graph" \
  -H "Content-Type: application/json" \
  -d '{"hello": "Hello, LangGraph!"}' \
  | jq '.' || curl -X POST "$BASE_URL/api/graph" \
  -H "Content-Type: application/json" \
  -d '{"hello": "Hello, LangGraph!"}'

echo ""
echo ""
echo "✅ 테스트 완료!"

