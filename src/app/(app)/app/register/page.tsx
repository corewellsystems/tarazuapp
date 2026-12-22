import { pageContext } from "@/server/page";
import { getRegister } from "@/server/services/register";
import { RegisterScreen } from "./register-screen";

export default async function RegisterPage() {
  const context = await pageContext("sales.create");
  return <RegisterScreen {...await getRegister(context)} />;
}
