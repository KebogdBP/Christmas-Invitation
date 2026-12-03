import type { Metadata } from "next";
import Script from "next/script";

export const metadata: Metadata = {
  title: "Ответы гостей · Рождество в Тимашевске",
  robots: { index: false, follow: false },
};

export default function Organizer() {
  return (
    <main className="wrap organizer">
      <a href="/">К приглашению</a>
      <h1>Ответы гостей</h1>
      <p>Введите код организатора, чтобы посмотреть ответы гостей и заявки на звонок.</p>
      <form id="organizer-form">
        <label className="field">
          <span>Код организатора</span>
          <input type="password" id="organizer-key" required autoComplete="off" />
        </label>
        <button type="submit" className="button button-primary">Показать ответы</button>
      </form>
      <p id="organizer-status" role="status"></p>
      <div id="organizer-results" className="organizer-results" hidden>
        <h2>Кто придёт</h2>
        <p id="organizer-no-guests" hidden>Пока никто не подтвердил участие.</p>
        <div className="table-scroll">
          <table>
            <thead><tr><th scope="col">Имя</th><th scope="col">Детей</th><th scope="col">Обновлено</th></tr></thead>
            <tbody id="organizer-rows"></tbody>
          </table>
        </div>
        <button type="button" id="organizer-download" className="button button-outline">Скачать список гостей (CSV)</button>
        <h2>Заявки на звонок</h2>
        <p id="organizer-max-status"></p>
        <p id="organizer-no-callbacks" hidden>Заявок пока нет.</p>
        <div className="table-scroll">
          <table>
            <thead><tr><th scope="col">Имя</th><th scope="col">Телефон</th><th scope="col">Получено</th><th scope="col">MAX</th></tr></thead>
            <tbody id="organizer-callbacks"></tbody>
          </table>
        </div>
      </div>
      <Script src="/organizer.js" strategy="afterInteractive" />
    </main>
  );
}
