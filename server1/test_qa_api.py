import requests

BASE_URL = "http://localhost:5000/api/qa"

def test_qa_success():
    data = {"question": "风机齿轮箱温度过高怎么办？"}
    resp = requests.post(BASE_URL, json=data)
    print("【成功用例】请求参数:", data)
    print("返回:", resp.json())
    assert resp.status_code == 200
    assert resp.json().get("success") is True
    assert "answer" in resp.json()

def test_qa_empty():
    data = {"question": ""}
    resp = requests.post(BASE_URL, json=data)
    print("【空问题用例】请求参数:", data)
    print("返回:", resp.json())
    assert resp.status_code == 200
    assert resp.json().get("success") is False
    assert "message" in resp.json()

def test_qa_no_question():
    data = {}
    resp = requests.post(BASE_URL, json=data)
    print("【无参数用例】请求参数:", data)
    print("返回:", resp.json())
    assert resp.status_code == 200
    assert resp.json().get("success") is False
    assert "message" in resp.json()

if __name__ == "__main__":
    print("==== 测试 /api/qa 接口 ====")
    test_qa_success()
    test_qa_empty()
    test_qa_no_question()
    print("==== 所有测试完成 ====") 