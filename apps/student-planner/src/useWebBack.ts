import type { NavigationContainerRefWithCurrent, NavigationState } from '@react-navigation/native';
import { useCallback, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

/** Số bước có thể lùi: mỗi màn hình chồng lên là một bước, đang ở tab khác tab đầu tính thêm một bước */
function backSteps(state: NavigationState) {
  const tabs = state.routes[0]?.state;
  const onOtherTab = tabs?.type === 'tab' && (tabs.index ?? 0) > 0;
  return state.index + (onOtherTab ? 1 : 0);
}

/**
 * Bản web: ghi mỗi bước điều hướng vào lịch sử trình duyệt (giữ nguyên địa chỉ), để vuốt cạnh màn hình
 * hoặc nút quay lại của điện thoại lùi đúng một màn hình thay vì thoát app.
 * Trả về hàm cần gọi mỗi khi trạng thái điều hướng đổi.
 */
export function useWebBack(navRef: NavigationContainerRefWithCurrent<any>) {
  const pushed = useRef(0); // số mục lịch sử app đã thêm
  const ignore = useRef(0); // số sự kiện popstate do chính app gây ra

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onPop = () => {
      if (ignore.current > 0) {
        ignore.current -= 1;
        return;
      }
      if (pushed.current === 0) return;
      pushed.current -= 1;
      if (navRef.isReady() && navRef.canGoBack()) navRef.goBack();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [navRef]);

  return useCallback(() => {
    if (Platform.OS !== 'web' || !navRef.isReady()) return;
    const state = navRef.getRootState();
    if (!state) return;
    const steps = backSteps(state);
    while (pushed.current < steps) {
      pushed.current += 1;
      window.history.pushState({ plannerStep: pushed.current }, '');
    }
    if (pushed.current > steps) {
      // Người dùng lùi bằng nút trong app: bỏ các mục lịch sử tương ứng
      const extra = pushed.current - steps;
      pushed.current = steps;
      ignore.current += 1;
      window.history.go(-extra);
    }
  }, [navRef]);
}
