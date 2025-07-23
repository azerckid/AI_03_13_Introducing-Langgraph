/**
 * LangGraph API 테스트 스크립트
 * 사용법: node test-graph.js
 */

const BASE_URL = process.env.BASE_URL || "http://localhost:5173";

async function testGraph() {
  console.log("🚀 LangGraph API 테스트\n");

  try {
    // 1. GET 요청으로 API 정보 확인
    console.log("1️⃣ GET 요청으로 API 정보 확인...");
    const getResponse = await fetch(`${BASE_URL}/api/graph`);
    const getData = await getResponse.json();
    console.log(JSON.stringify(getData, null, 2));
    console.log("\n");

    // 2. POST 요청으로 그래프 실행
    console.log("2️⃣ POST 요청으로 그래프 실행...");
    const postResponse = await fetch(`${BASE_URL}/api/graph`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        hello: "Hello, LangGraph!",
      }),
    });

    const postData = await postResponse.json();
    console.log(JSON.stringify(postData, null, 2));
    console.log("\n");

    if (postData.success) {
      console.log("✅ 그래프 실행 성공!");
      console.log("📊 결과:", postData.result);
    } else {
      console.log("❌ 그래프 실행 실패:", postData.error);
    }
  } catch (error) {
    console.error("❌ 테스트 중 오류 발생:", error.message);
    console.error("\n💡 개발 서버가 실행 중인지 확인하세요:");
    console.error("   npm run dev");
  }
}

testGraph();

