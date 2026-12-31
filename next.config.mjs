import withPWA from 'next-pwa';
import defaultRuntimeCaching from 'next-pwa/cache.js';

const isDev = process.env.NODE_ENV === 'development';

// 로컬에서 띄운 PHP API 주소. 배포한 화면은 같은 도메인의 /back 을 쓰므로 개발 서버에서만 사용
const backendUrl = process.env.BACKEND_URL || 'http://127.0.0.1:8000';

const nextConfig = {
    turbopack: {},
    // 공유 호스팅에는 이미지 최적화 서버가 없으므로 원본을 그대로 사용
    images: { unoptimized: true },
    ...(isDev
        ? {
              async rewrites() {
                  return [{ source: '/back/:path*', destination: `${backendUrl}/back/:path*` }];
              },
          }
        : { output: 'export' }),
};

export default withPWA({
    disable: isDev,
    dest: 'public',
    register: true,
    skipWaiting: true,
    // 한글 글꼴은 파일이 180개가 넘어 미리 받지 않고, 화면에 쓰는 것만 브라우저가 받게 함
    buildExcludes: [/static\/media\/.*\.woff2$/],
    runtimeCaching: [
        // 로그인 상태나 예전 목록이 남지 않도록 API 응답은 저장하지 않음. 먼저 맞는 규칙이 적용되므로 맨 앞에 둠
        {
            urlPattern: ({ url }) => self.origin === url.origin && url.pathname.startsWith('/back/'),
            handler: 'NetworkOnly',
        },
        ...defaultRuntimeCaching,
    ],
})(nextConfig);
