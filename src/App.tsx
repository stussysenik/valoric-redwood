// App.tsx — root component
import { AppLayout } from "./layouts/AppLayout";
import { useAppState } from "./hooks/useAppState";

export default function App() {
  const { model, dispatch } = useAppState();
  return <AppLayout model={model} dispatch={dispatch} />;
}
