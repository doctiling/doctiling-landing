import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { renderWithHost as renderWithHostBase } from '../helpers/host';
import type { ReactElement } from 'react';
import userEvent from '@testing-library/user-event';
import type { LandingHost } from '../../src/host';
import { HeroAccessForm } from '../../src/components/HeroAccessForm';

const submitDemoRequest = vi.fn();
const toast = vi.fn();
const track = vi.fn();
const renderWithHost = (ui: ReactElement, overrides: Partial<LandingHost> = {}) =>
  renderWithHostBase(ui, { submitDemoRequest, notify: toast, track, ...overrides });

beforeEach(() => {
  submitDemoRequest.mockReset();
  toast.mockReset();
  track.mockReset();
});

const emailField = () => screen.getByLabelText('landing.hero.access.emailLabel');
const submitBtn = () => screen.getByRole('button', { name: /landing\.hero\.access\.submit/ });
const form = () => emailField().closest('form')!;

describe('HeroAccessForm', () => {
  it('is a GET form to the host sign-in that carries the email, so sign-up needs no invitation', () => {
    renderWithHost(<HeroAccessForm detailsHref="#demo" />);
    expect(form()).toHaveAttribute('method', 'get');
    expect(form()).toHaveAttribute('action', '/es/signin');
    expect(emailField()).toHaveAttribute('name', 'email');
  });

  it('points at an absolute sign-in when the product lives on another host', () => {
    renderWithHost(<HeroAccessForm detailsHref="#demo" />, {
      routes: { signin: 'https://studio.example/es/signin' },
    });
    expect(form()).toHaveAttribute('action', 'https://studio.example/es/signin');
  });

  it('never files a demo request: the visitor signs up on their own', async () => {
    const user = userEvent.setup();
    renderWithHost(<HeroAccessForm detailsHref="#demo" />);
    await user.type(emailField(), 'ada@engines.example');
    fireEvent.submit(form());
    expect(submitDemoRequest).not.toHaveBeenCalled();
  });

  it('reports the sign-up start as the hero form when no page is given', async () => {
    const user = userEvent.setup();
    renderWithHost(<HeroAccessForm detailsHref="#demo" />);
    await user.type(emailField(), 'ada@engines.example');
    fireEvent.submit(form());
    expect(track).toHaveBeenCalledWith('generate_lead', { form: 'hero', page: undefined, method: 'signup' });
  });

  it('attributes the sign-up start to its page and tags the submit as a named CTA', async () => {
    const user = userEvent.setup();
    renderWithHost(<HeroAccessForm detailsHref="#demo" form="use_case" page="use-cases/legal" analytics="use_case_cta" />);
    expect(submitBtn()).toHaveAttribute('data-analytics', 'use_case_cta');
    await user.type(emailField(), 'ada@engines.example');
    fireEvent.submit(form());
    expect(track).toHaveBeenCalledWith('generate_lead', { form: 'use_case', page: 'use-cases/legal', method: 'signup' });
  });

  it('warns and stays on the page when the email is not valid', () => {
    renderWithHost(<HeroAccessForm detailsHref="#demo" />);
    const event = new Event('submit', { bubbles: true, cancelable: true });
    form().dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(track).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'landing.demo.errors.invalid_email' }));
  });

  it('keeps a link to the guided-demo form', () => {
    renderWithHost(<HeroAccessForm detailsHref="#demo" />);
    expect(screen.getByRole('link', { name: /landing\.hero\.access\.details/ })).toHaveAttribute('href', '#demo');
  });

  it('offers Google in one click: the host sign-in with ?provider=google, reported as a google lead', () => {
    renderWithHost(<HeroAccessForm detailsHref="#demo" form="guide" page="guides/what-is-mcp" />);
    const google = screen.getByRole('link', { name: /landing\.hero\.access\.google/ });
    expect(google).toHaveAttribute('href', '/es/signin?provider=google');
    fireEvent.click(google);
    expect(track).toHaveBeenCalledWith('generate_lead', { form: 'guide', page: 'guides/what-is-mcp', method: 'google' });
  });

  it('offers to open the app instead of a form to someone already signed in', () => {
    renderWithHost(<HeroAccessForm detailsHref="#demo" analytics="guide_cta" />, { isAuthenticated: true });
    expect(screen.queryByLabelText('landing.hero.access.emailLabel')).not.toBeInTheDocument();
    const link = screen.getByRole('link', { name: /landing\.nav\.openApp/ });
    expect(link).toHaveAttribute('href', '/es/kb');
    expect(link).toHaveAttribute('data-analytics', 'guide_cta');
  });
});
