import Login from "@/features/auth/login";
import { wait } from "@/lib/utils";

export default function LoginPage() {
  wait(10000);
  return (
    <div className="min-h-svh">
      <Login />
    </div>
  );
}
