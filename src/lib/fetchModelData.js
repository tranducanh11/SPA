// Hàm gọi API chung tự động đính kèm JWT token từ localStorage
export default async function fetchModel(url, options = {}) {
  const token = localStorage.getItem("token");
  const headers = { ...(options.headers || {}) };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  // Không ép Content-Type JSON nếu đang upload file bằng FormData
  if (options.body && !(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, { ...options, headers });
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  if (!response.ok) {
    if (isJson) {
      const errData = await response.json().catch(() => null);
      throw new Error((errData && (errData.message || errData.error)) || `HTTP error! Status: ${response.status}`);
    }
    const errText = await response.text();
    throw new Error(errText || `HTTP error! Status: ${response.status}`);
  }

  if (!isJson) {
    throw new Error("Backend đang khởi động, vui lòng đợi vài giây rồi thử lại!");
  }
  return response.json();
}
