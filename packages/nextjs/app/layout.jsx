import "./style.css";
import Providers from "./providers";
export const metadata = { title: "Слот · Встреча группы" };
export default function Layout({ children }) {
  return (
    <html lang="ru">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
