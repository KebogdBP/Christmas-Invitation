import Script from "next/script";
import { chapters } from "./story";

const eventDate = "2026-12-24T18:00:00+03:00";
const address = "Тимашевск, ул. Шияна, 54";
const maxUrl = "https://max.ru/u/f9LHodD0cOIm1VOI0UyxnY32FV2oBTsNDioJoWdtLXgJ8Wo4sdnCljFQpsQ";
const contacts = [
  { icon: "phone", label: "Позвонить", href: "tel:+79189815890" },
  { icon: "sms", label: "СМС", href: "sms:+79189815890" },
  { icon: "email", label: "Почта", href: "mailto:batvamail@gmail.com" },
  { icon: "telegram", label: "Telegram", href: "https://t.me/stranitsapastora" },
  { icon: "max", label: "MAX", href: maxUrl },
];

function Star({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`star ${className}`} />;
}

function Watercolor({ image, alt, className = "" }: { image: string; alt: string; className?: string }) {
  return <img className={`watercolor ${className}`} src={`/story/${image}-watercolor.webp`} alt={alt} width={640} height={960} loading="lazy" decoding="async" />;
}

export default function Invitation() {
  return (
    <>
      <a className="skip-link" href="#main">К приглашению</a>
      <main id="main">
        <section className="hero" aria-labelledby="invitation-title">
          <div className="wrap hero-inner">
            <figure className="invitation-frame">
              <img src="/story/invitation26.webp" alt="Рождественская открытка с Младенцем Христом в яслях, ангелом, пастухом и мудрецами. 24 декабря, 18:00, Тимашевск, улица Шияна, 54. Для всех детей подарки." width={800} height={1200} fetchPriority="high" />
            </figure>
            <div className="hero-copy">
              <div className="hero-ornament" aria-hidden="true"><span /><Star /><span /></div>
              <p className="event-date"><time dateTime={eventDate}>24 декабря · 18:00</time></p>
              <h1 id="invitation-title">Рождественское<br /> торжество</h1>
              <p className="hero-lead">Приглашаем вас и ваших детей отпраздновать рождение Христа.</p>
              <div className="hero-details">
                <p><span className="pin" aria-hidden="true" />{address}</p>
                <p><span className="gift" aria-hidden="true">✧</span>Подарки для всех детей</p>
              </div>
              <a className="button button-primary" href="#story">Читать историю</a>
            </div>
          </div>
        </section>

        <section className="story-section" id="story" aria-labelledby="story-title">
          <div className="wrap">
            <div className="section-heading">
              <Star />
              <h2 id="story-title">История Рождества</h2>
              <p>От Эдемского сада до рождения и воскресения Христа.</p>
            </div>
            <div className="chapters">
              {chapters.map((chapter, index) => (
                <article className={`chapter chapter-${index % 4}`} key={chapter.image}>
                  <div className="chapter-picture"><Watercolor image={chapter.image} alt={chapter.alt} /></div>
                  <div className="chapter-copy">
                    <h3>{chapter.title}</h3>
                    <p>{chapter.text}</p>
                    {"verse" in chapter && (
                      <figure className="verse">
                        <blockquote><p>«{chapter.verse}»</p></blockquote>
                        <figcaption>{chapter.reference}</figcaption>
                      </figure>
                    )}
                  </div>
                </article>
              ))}
            </div>
            <div className="story-close">
              <Star />
              <h3>Какой ты дашь Ему ответ?</h3>
              <p>Приди к Нему и поклонись, как когда-то пришли пастухи и мудрецы!</p>
              <button className="button button-primary" type="button" id="callback-open">Хочу узнать больше</button>
              <p className="callback-confirmation" id="callback-confirmation" role="status" hidden></p>
              <a className="callback-direct" id="callback-max" href={maxUrl} target="_blank" rel="noopener noreferrer" hidden>Скопировать заявку и открыть MAX</a>
              <noscript><a href={maxUrl}>Написать нам в MAX</a></noscript>
            </div>
          </div>
        </section>

        <section className="countdown-section" id="countdown" aria-labelledby="countdown-title">
          <div className="wrap countdown-inner">
            <Watercolor image="christmas-countdown-clock" alt="Акварельные часы под рождественской звездой" className="clock-picture" />
            <div className="section-heading countdown-copy">
              <h2 id="countdown-title">До нашей встречи</h2>
              <p><time dateTime={eventDate}>24 декабря 2026 · 18:00</time> по Москве</p>
              <div className="countdown" data-countdown={eventDate} aria-label="Обратный отсчёт до начала торжества" hidden>
                {[["days", "дней"], ["hours", "часов"], ["minutes", "минут"], ["seconds", "секунд"]].map(([unit, label]) => (
                  <div className="time-tile" key={unit}><strong data-unit={unit}>00</strong><span>{label}</span></div>
                ))}
              </div>
              <p id="countdown-finished" hidden>Рождественское торжество уже началось!</p>
            </div>
          </div>
        </section>

        <section className="quiz-section" id="quiz" aria-labelledby="quiz-title">
          <div className="wrap quiz-layout">
            <div className="quiz-intro">
              <div className="section-heading">
                <Star />
                <h2 id="quiz-title">Рождественская викторина</h2>
                <p>Вспомни детали истории и выбери верные ответы.</p>
              </div>
              <Watercolor image="christmas-quiz" alt="Открытая книга с иллюстрацией Рождества и вопросительным знаком" className="quiz-picture" />
            </div>
            <div className="quiz-card" id="quiz-card">
              <div className="quiz-progress" aria-hidden="true"></div>
              <p id="quiz-step" className="quiz-step"></p>
              <h3 id="quiz-question" tabIndex={-1}>Вопросы по истории</h3>
              <div id="quiz-options" className="quiz-options" role="group" aria-labelledby="quiz-question"></div>
              <p id="quiz-feedback" className="quiz-feedback" aria-live="polite"></p>
              <button className="button button-primary" type="button" id="quiz-next" hidden>Следующий вопрос</button>
              <noscript><p>Чтобы пройти викторину, включите JavaScript в браузере.</p></noscript>
            </div>
          </div>
        </section>

        <section className="rsvp-section" id="rsvp" aria-labelledby="rsvp-title">
          <div className="wrap section-heading">
            <Star />
            <h2 id="rsvp-title">Вы придёте?</h2>
            <p>Сообщите нам, будете ли вы на празднике. Мы хотим, чтобы каждый ребёнок получил подарок.</p>
            <div className="rsvp-actions">
              <button className="button button-primary" type="button" data-reply="yes">Буду</button>
              <button className="button button-outline" type="button" data-reply="no">Не буду</button>
            </div>
            <p id="rsvp-confirmation" role="status" hidden></p>
            <noscript><p>Чтобы отправить ответ, включите JavaScript в браузере.</p></noscript>
          </div>
        </section>
      </main>

      <footer className="closing">
        <Watercolor image="christmas-play-invitation" alt="Рождественская открытка с Младенцем Христом, пастухами и мудрецами под Вифлеемской звездой" className="closing-card" />
        <nav className="contact-links" id="contacts" aria-label="Как с нами связаться">
          {contacts.map(({ icon, label, href }) => (
            <a className="contact-link" key={icon} href={href} aria-label={label} title={label}>
              <img src={`/contacts/${icon}.webp`} alt="" width={128} height={128} loading="lazy" />
            </a>
          ))}
        </nav>
        <div className="footer-meta">
          <a className="footer-admin" href="/admin">Админка</a>
          <p className="visit-counter" id="visit-counter" hidden></p>
        </div>
      </footer>

      <dialog className="rsvp-dialog" id="rsvp-dialog" aria-labelledby="rsvp-dialog-title">
        <form id="rsvp-form" method="dialog">
          <button className="close-button" type="button" id="rsvp-dismiss" aria-label="Закрыть">×</button>
          <Star />
          <h2 id="rsvp-dialog-title">До встречи на празднике!</h2>
          <label className="field">
            <span>Ваше имя</span>
            <input id="rsvp-name" name="name" type="text" autoComplete="given-name" required minLength={2} maxLength={80} />
          </label>
          <label className="field">
            <span>Сколько детей будет с вами? <span className="field-note">(необязательно)</span></span>
            <select id="rsvp-children" name="children" defaultValue="" aria-describedby="gift-note">
              <option value="">Укажу позже</option>
              <option value="0">Приду без детей</option>
              {Array.from({ length: 10 }, (_, index) => <option key={index} value={index + 1}>{index + 1}</option>)}
              <option value="other">Больше 10</option>
            </select>
            <span id="gift-note" className="field-note">Мы хотим, чтобы каждый ребёнок получил подарок.</span>
          </label>
          <label className="field" id="extra-children-field" hidden>
            <span>Укажите количество детей</span>
            <input id="rsvp-extra-children" type="number" min={11} max={100} inputMode="numeric" />
          </label>
          <button className="button button-primary" type="submit" id="rsvp-submit">Отправить ответ</button>
          <p className="form-error" id="rsvp-error" role="alert" hidden></p>
        </form>
      </dialog>

      <dialog className="rsvp-dialog" id="callback-dialog" aria-labelledby="callback-dialog-title">
        <form id="callback-form" method="dialog">
          <button className="close-button" type="button" id="callback-dismiss" aria-label="Закрыть">×</button>
          <Star />
          <h2 id="callback-dialog-title">Хочу узнать больше</h2>
          <p>Оставьте имя и телефон. Мы позвоним вам, чтобы поговорить о Христе.</p>
          <label className="field">
            <span>Ваше имя</span>
            <input id="callback-name" name="name" type="text" autoComplete="given-name" required minLength={2} maxLength={80} />
          </label>
          <label className="field">
            <span>Номер телефона</span>
            <input id="callback-phone" name="phone" type="tel" autoComplete="tel" required maxLength={30} placeholder="+7 (___) ___-__-__" />
          </label>
          <button className="button button-primary" type="submit" id="callback-submit">Попросить перезвонить</button>
          <p className="form-error" id="callback-error" role="alert" hidden></p>
          <a className="callback-direct" href={maxUrl}>Написать нам в MAX</a>
        </form>
      </dialog>
      <Script src="/invitation.js" strategy="afterInteractive" />
    </>
  );
}
