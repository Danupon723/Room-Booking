import axios from "axios";
import { ref } from "vue";
import { getToken, clearSession } from "./auth";

// ข้อความแจ้งเตือนกลาง (แสดงด้วย v-snackbar ใน dashborad.vue)
export const toast = ref({ show: false });
export const notify = (text, color = "success") =>
  (toast.value = { show: true, text, color });

export const errorText = (
  err,
  fallback = "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง",
) =>
  err.response?.data?.message ||
  (err.response ? fallback : "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");

// เรียก API แล้วแจ้งผลผ่าน toast คืน true เมื่อสำเร็จ
export async function send(call, successMessage) {
  try {
    await call();
    notify(successMessage);
    return true;
  } catch (err) {
    notify(errorText(err), "error");
    return false;
  }
}

// แนบ token ทุก request และ logout เมื่อ token หมดอายุ (401)
export function setupAxios(router) {
  axios.interceptors.request.use((config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  axios.interceptors.response.use(null, (err) => {
    if (err.response?.status === 401 && getToken()) {
      clearSession();
      router.push("/");
    }
    return Promise.reject(err);
  });
}
