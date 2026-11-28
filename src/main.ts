import { html, render, type LitElement } from 'lit';

import './styles/index.css';
import './views/home-view';
import './views/project-view';
import './views/about-view';
import './views/contact-view';
import './views/privacy-view';
import { applyLocaleFromUrl, canonicalizeLocaleInUrl } from './localization';

type ViewName = 'home' | 'project' | 'about' | 'contact' | 'privacy';

const appRoot = document.querySelector<HTMLElement>('#app');

if (!appRoot) {
  throw new Error('Unable to start ZIRON: the #app root element is missing.');
}

const root = appRoot;
let currentView: ViewName | null = null;

function getViewFromSearch(search: string): ViewName {
  const requestedView = new URLSearchParams(search).get('view');

  switch (requestedView) {
    case 'project':
    case 'about':
    case 'contact':
    case 'privacy':
      return requestedView;
    default:
      return 'home';
  }
}

async function renderView(view: ViewName) {
  currentView = view;

  render(
    view === 'project'
      ? html`<project-view></project-view>`
      : view === 'about'
        ? html`<about-view></about-view>`
        : view === 'contact'
          ? html`<contact-view></contact-view>`
          : view === 'privacy'
            ? html`<privacy-view></privacy-view>`
            : html`<home-view></home-view>`,
    root,
  );

  const viewElement = root.firstElementChild as LitElement | null;
  if (viewElement && 'updateComplete' in viewElement) {
    await viewElement.updateComplete;
  }
}

function scrollForNavigation(hash: string) {
  if (hash) {
    const targetId = decodeURIComponent(hash.slice(1));
    const target = targetId ? document.getElementById(targetId) : null;

    if (target) {
      target.scrollIntoView({ behavior: 'instant' });
      return;
    }
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

let fallbackTimer: number | undefined;

async function transitionToView(nextView: ViewName, hash: string) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    await renderView(nextView);
    scrollForNavigation(hash);
    return;
  }

  if (typeof document.startViewTransition !== 'function') {
    window.clearTimeout(fallbackTimer);
    document.documentElement.dataset.viewFallbackEnter = 'true';
    await renderView(nextView);
    scrollForNavigation(hash);
    fallbackTimer = window.setTimeout(() => {
      delete document.documentElement.dataset.viewFallbackEnter;
    }, 520);
    return;
  }

  const transition = document.startViewTransition(async () => {
    await renderView(nextView);
    scrollForNavigation(hash);
  });

  await transition.finished;
}

function handleLinkClick(event: MouseEvent) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');

  if (!anchor || anchor.hasAttribute('download')) {
    return;
  }

  const target = anchor.getAttribute('target');
  if (target && target !== '_self') {
    return;
  }

  const currentUrl = new URL(window.location.href);
  const nextUrl = new URL(anchor.href, currentUrl);

  if (nextUrl.origin !== currentUrl.origin || nextUrl.pathname !== currentUrl.pathname) {
    return;
  }

  const nextView = getViewFromSearch(nextUrl.search);

  if (nextView === currentView) {
    const scrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth';

    if (nextUrl.hash) {
      const targetId = decodeURIComponent(nextUrl.hash.slice(1));
      const target = targetId ? document.getElementById(targetId) : null;

      if (target) {
        event.preventDefault();
        if (nextUrl.hash !== currentUrl.hash || nextUrl.search !== currentUrl.search) {
          window.history.pushState(null, '', `${nextUrl.search}${nextUrl.hash}`);
        }
        target.scrollIntoView({ behavior: scrollBehavior });
      }
      return;
    }

    if (nextUrl.search === currentUrl.search) {
      event.preventDefault();
      if (currentUrl.hash) {
        window.history.replaceState(null, '', nextUrl.search || nextUrl.pathname);
      }
      window.scrollTo({
        top: 0,
        behavior: scrollBehavior,
      });
    }
    return;
  }

  event.preventDefault();
  window.history.pushState(null, '', `${nextUrl.search}${nextUrl.hash}`);
  canonicalizeLocaleInUrl();

  void applyLocaleFromUrl().then(() => transitionToView(nextView, nextUrl.hash));
}

async function start() {
  canonicalizeLocaleInUrl();
  await applyLocaleFromUrl();
  await renderView(getViewFromSearch(window.location.search));
}

document.addEventListener('click', handleLinkClick);

window.addEventListener('popstate', () => {
  canonicalizeLocaleInUrl();
  const nextView = getViewFromSearch(window.location.search);

  void applyLocaleFromUrl().then(() => {
    if (nextView !== currentView) {
      return transitionToView(nextView, window.location.hash);
    }
    return undefined;
  });
});

void start();
