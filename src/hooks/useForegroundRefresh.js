import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export default function useForegroundRefresh(
  interval = 60000
) {
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let previous = AppState.currentState;

    function refresh() {
      if (AppState.currentState === 'active') {
        setRevision(value => value + 1);
      }
    }

    const timer = setInterval(refresh, interval);

    const subscription = AppState.addEventListener(
      'change',
      next => {
        if (
          previous !== 'active' &&
          next === 'active'
        ) {
          setRevision(value => value + 1);
        }

        previous = next;
      }
    );

    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [interval]);

  return revision;
}