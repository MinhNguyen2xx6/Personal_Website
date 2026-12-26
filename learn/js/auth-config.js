// Cấu hình Đăng nhập Google & Đồng bộ tiến độ học tập cho /learn/
// Chọn 1 trong 2 chế độ dưới đây rồi lưu file:
//
// [CHẾ ĐỘ 1 - KHUYÊN DÙNG] Firebase Auth (Google) + Cloud Firestore (đồng bộ đa thiết bị)
//   1. Vào https://console.firebase.google.com/ -> Tạo project (miễn phí gói Spark)
//   2. Vào Authentication -> Sign-in method -> Bật nhà cung cấp "Google"
//      và thêm tên miền "minhng.id.vn" (và "localhost") vào Authorized domains
//   3. Vào Firestore Database -> Create database -> đặt Security Rules:
//        rules_version = '2';
//        service cloud.firestore {
//          match /databases/{database}/documents {
//            match /users/{userId}/{document=**} {
//              allow read, write: if request.auth != null && request.auth.uid == userId;
//            }
//          }
//        }
//   4. Vào Project Settings -> Your apps (Web) -> dán firebaseConfig vào bên dưới.
//
// [CHẾ ĐỘ 2 - CHỈ OAUTH] Google Identity Services (chỉ cần googleClientId, lưu theo tài khoản trên trình duyệt)
//   1. Vào https://console.cloud.google.com/apis/credentials -> Create OAuth Client ID (Web application)
//   2. Thêm Authorized JavaScript origins: https://minhng.id.vn và http://localhost:5173
//   3. Dán Client ID vào googleClientId bên dưới.

window.LEARN_AUTH_CONFIG = {
  firebaseConfig: {
    apiKey: 'AIzaSyBaatVFzGhpd0ENQ3jyxslfglCbcQ4VnNw',
    authDomain: 'devops-and-infra-b0ea7.firebaseapp.com',
    projectId: 'devops-and-infra-b0ea7',
    storageBucket: 'devops-and-infra-b0ea7.firebasestorage.app',
    messagingSenderId: '892355391408',
    appId: '1:892355391408:web:dcb9ec42d5b4b4e333b075',
    measurementId: 'G-380HGWBHF2'
  },
  googleClientId: '',
  requireLogin: true,
  allowLocalFallbackWhenUnconfigured: true
};
