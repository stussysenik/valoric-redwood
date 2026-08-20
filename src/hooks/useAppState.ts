// TEA hook — useReducer + dispatch wrapper
import { useReducer, useCallback, useMemo } from "react";
import { update, initialModel, type AppModel, type Msg } from "../core/model";

export interface AppState {
  model: AppModel;
  dispatch: (msg: Msg) => void;
}

export function useAppState(): AppState {
  const [model, rawDispatch] = useReducer(update, undefined, initialModel);

  const dispatch = useCallback((msg: Msg) => {
    rawDispatch(msg);
  }, []);

  return useMemo(() => ({ model, dispatch }), [model, dispatch]);
}
