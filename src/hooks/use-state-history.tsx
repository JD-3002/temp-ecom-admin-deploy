import * as React from "react";

export interface UseStateHistoryHandler<T> {
  set: (value: T) => void;
  back: (steps?: number) => void;
  forward: (steps?: number) => void;
  reset: () => void;
}

export interface UseStateHistory<T> {
  history: T[];
  current: number;
}

export function useStateHistory<T>(
  initialValue: T,
): [T, UseStateHistoryHandler<T>, UseStateHistory<T>] {
  const [state, setState] = React.useState<UseStateHistory<T>>({
    history: [initialValue],
    current: 0,
  });

  React.useEffect(() => {
    if (initialValue) {
      setState({
        history: [initialValue],
        current: 0,
      });
    }
    // if (state.current < state.history.length - 1) {
    //   setState((currentState) => ({
    //     history: currentState.history.slice(0, currentState.current + 1),
    //     current: currentState.current,
    //   }));
    // }
  }, [initialValue]);

  const set = React.useCallback((value: T) => {
    setState((currentState) => {
      const nextState = [
        ...currentState.history.slice(0, currentState.current + 1),
        value,
      ];
      return {
        history: nextState,
        current: nextState.length - 1,
      };
    });
  }, []);

  const back = React.useCallback((steps: number = 1) => {
    setState((currentState) => {
      const newCurrent = Math.max(0, currentState.current - steps);
      return {
        history: currentState.history,
        current: newCurrent,
      };
    });
  }, []);

  const forward = React.useCallback((steps: number = 1) => {
    setState((currentState) => {
      const newCurrent = Math.min(
        currentState.history.length - 1,
        currentState.current + steps,
      );
      return {
        history: currentState.history,
        current: newCurrent,
      };
    });
  }, []);

  const reset = React.useCallback(() => {
    setState({
      history: [initialValue],
      current: 0,
    });
  }, [initialValue]);

  const handlers = React.useMemo(
    () => ({ set, back, forward, reset }),
    [set, back, forward, reset],
  );

  return [state.history[state.current], handlers, state];
}
