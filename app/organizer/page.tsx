import type { Metadata } from "next";
import Script from "next/script";
import "./organizer.css";

export const metadata: Metadata = {
  title: "Панель организатора · Рождество в Тимашевске",
  alternates: { canonical: "/admin" },
  robots: { index: false, follow: false },
};

export default function Organizer() {
  return (
    <main className="wrap organizer">
      <header className="organizer-header">
        <a className="organizer-back" href="/">К приглашению</a>
        <h1>Панель организатора</h1>
      </header>
      <div className="organizer-login" id="organizer-login">
        <form id="organizer-form" method="post">
          <label className="field">
            <span>Код организатора</span>
            <input type="password" id="organizer-key" required autoComplete="current-password" />
          </label>
          <button type="submit" className="button button-primary">Войти</button>
        </form>
      </div>
      <p className="organizer-status" id="organizer-status" role="status"></p>
      <div id="organizer-results" className="organizer-results" tabIndex={-1} hidden>
        <div className="organizer-actions">
          <button type="button" id="organizer-refresh" className="button button-primary">Обновить данные</button>
          <button type="button" id="organizer-logout" className="button button-outline">Выйти</button>
        </div>
        <dl className="organizer-metrics">
          <div><dt>Посетители</dt><dd id="organizer-visitors"></dd></div>
          <div><dt>Буду</dt><dd id="organizer-yes"></dd></div>
          <div><dt>Не буду</dt><dd id="organizer-no"></dd></div>
          <div><dt>Детей к подаркам</dt><dd id="organizer-children"></dd></div>
        </dl>
        <section className="organizer-panel" aria-labelledby="organizer-guests-heading">
          <div className="organizer-panel-top">
            <h2 id="organizer-guests-heading">Ответы гостей</h2>
            <button type="button" id="organizer-download" className="button button-outline">Скачать список гостей</button>
          </div>
          <p id="organizer-unknown-children" hidden></p>
          <label className="field organizer-filter">
            <span>Показать</span>
            <select id="organizer-filter" defaultValue="all">
              <option value="all">Все ответы</option>
              <option value="yes">Буду</option>
              <option value="no">Не буду</option>
            </select>
          </label>
          <p id="organizer-no-guests" hidden>Здесь пока нет ответов.</p>
          <div className="table-scroll" role="region" aria-label="Список гостей" tabIndex={0}>
            <table role="table">
              <thead role="rowgroup"><tr role="row"><th scope="col">Имя</th><th scope="col">Ответ</th><th scope="col">Детей</th><th scope="col">Обновлено</th><th scope="col">Действие</th></tr></thead>
              <tbody id="organizer-rows" role="rowgroup"></tbody>
            </table>
          </div>
        </section>
        <section className="organizer-panel" aria-labelledby="organizer-callbacks-heading">
          <h2 id="organizer-callbacks-heading">Заявки на звонок</h2>
          <p id="organizer-max-status"></p>
          <p id="organizer-no-callbacks" hidden>Заявок пока нет.</p>
          <div className="table-scroll" role="region" aria-label="Список заявок на звонок" tabIndex={0}>
            <table role="table">
              <thead role="rowgroup"><tr role="row"><th scope="col">Имя</th><th scope="col">Телефон</th><th scope="col">Получено</th><th scope="col">MAX</th><th scope="col">Действие</th></tr></thead>
              <tbody id="organizer-callbacks" role="rowgroup"></tbody>
            </table>
          </div>
        </section>
      </div>
      <dialog className="rsvp-dialog" id="organizer-edit" aria-labelledby="organizer-edit-title">
        <form id="organizer-edit-form" method="dialog">
          <button className="close-button" type="button" id="organizer-edit-close" aria-label="Закрыть">×</button>
          <h2 id="organizer-edit-title">Изменить запись</h2>
          <label className="field">
            <span>Имя</span>
            <input type="text" id="organizer-edit-name" minLength={2} maxLength={80} />
          </label>
          <label className="field" id="organizer-edit-attendance-field">
            <span>Ответ</span>
            <select id="organizer-edit-attendance">
              <option value="yes">Буду</option>
              <option value="no">Не буду</option>
            </select>
          </label>
          <label className="field" id="organizer-edit-children-field">
            <span>Сколько детей <span className="field-note">(необязательно)</span></span>
            <input type="number" id="organizer-edit-children" min={0} max={100} step={1} inputMode="numeric" />
          </label>
          <label className="field" id="organizer-edit-phone-field">
            <span>Телефон</span>
            <input type="tel" id="organizer-edit-phone" maxLength={30} />
          </label>
          <button type="submit" id="organizer-edit-save" className="button button-primary">Сохранить</button>
          <p className="form-error" id="organizer-edit-error" role="alert" hidden></p>
        </form>
      </dialog>
      <Script src="/organizer.js?v=3" strategy="afterInteractive" />
    </main>
  );
}
