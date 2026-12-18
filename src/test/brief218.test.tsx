/** Brief 218: video titles up to 200 characters; the shown title holds two lines. */
import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'fs';
import { resolve } from 'path';

type MentionProps = React.ComponentProps<typeof import('@/components/mentions/MentionsComposerInput').MentionsComposerInput>;
const h = vi.hoisted(() => ({ mentionProps: [] as MentionProps[] }));
// Preserve every export; only the input itself is replaced by a plain textarea.
vi.mock('@/components/mentions/MentionsComposerInput', async importOriginal => {
  const actual = await importOriginal<typeof import('@/components/mentions/MentionsComposerInput')>();
  return { ...actual, MentionsComposerInput: (props: MentionProps) => {
    h.mentionProps.push(props);
    return <textarea ref={props.inputRef} value={stripMentionMarkup(props.value)} placeholder={props.placeholder} maxLength={props.maxLength} onChange={e => props.onChange(e.target.value)} />;
  } };
});
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

import { VideoTitleDescription } from '@/features/post-v2/components/video/VideoComposerFields';
import { VideoTeaser } from '@/features/video-details/VideoTeaser';
import { emptyVideoDetails, VIDEO_LIMITS } from '@/features/post-v2/lib/videoDetails';
import { serializeMention, stripMentionMarkup } from '@/lib/mentions/format';

const read = (path: string) => readFileSync(resolve(__dirname, '..', path), 'utf8');
const mention = serializeMention({ display: 'Thomas Holmes', entityType: 'user', entityId: '11111111-1111-4111-8111-111111111111' });
const titleProps = () => [...h.mentionProps].reverse().find(p => p.placeholder === "What's this video?")!;
const input = () => screen.getByRole('textbox', { name: 'Video title' });
const type = (value: string) => fireEvent.change(input(), { target: { value } });
const plain = () => screen.getByTestId('plain').textContent;
const markup = () => screen.getByTestId('markup').textContent;
function Title() {
  const [details, set] = useState(emptyVideoDetails());
  return <><VideoTitleDescription details={details} description="" long={false} currentUserId="me" onChange={patch => set(current => ({ ...current, ...patch }))} onDetails={() => {}} /><output data-testid="markup">{details.titleMarkup}</output><output data-testid="plain">{details.title}</output></>;
}
beforeEach(() => { h.mentionProps = []; });
afterEach(cleanup);

describe('Brief 218 §1: the limit', () => {
  it('VIDEO_LIMITS.title is 200', () => { expect(VIDEO_LIMITS.title).toBe(200); });
  it('the title field reads the constant and types no 80 or 200', () => {
    const source = read('features/post-v2/components/video/VideoComposerFields.tsx');
    expect(source).not.toMatch(/\b(80|200)\b/);
    expect(source).toContain('plain.length > VIDEO_LIMITS.title');
    expect(source).toContain('titleOffset(next, VIDEO_LIMITS.title)');
    expect(source).toContain('maxLength={VIDEO_LIMITS.title}');
    expect(source).toContain('{details.title.length}/{VIDEO_LIMITS.title}');
  });
  it('the field hands the limit to the input', () => {
    render(<Title />);
    expect(titleProps().maxLength).toBe(200);
    expect(input()).toHaveAttribute('maxlength', '200');
  });
  it('200 characters are all kept and the counter reads 200/200', () => {
    render(<Title />); type('a'.repeat(200));
    expect(plain()).toBe('a'.repeat(200));
    expect(screen.getByText('200/200')).toBeInTheDocument();
  });
  it('a 201st character is refused', () => {
    render(<Title />); type('a'.repeat(200)); type(`${'a'.repeat(200)}b`);
    expect(plain()).toBe('a'.repeat(200));
    expect(screen.getByText('200/200')).toBeInTheDocument();
  });
  it('a pasted title longer than 200 is cut to 200', () => {
    render(<Title />); type('a'.repeat(260));
    expect(plain()).toBe('a'.repeat(200));
  });
  it('the cut never goes through a mention', () => {
    render(<Title />);
    act(() => titleProps().onChange(mention));
    expect(plain()).toBe('@Thomas Holmes');
    // The same mention now straddles the 200th character: it goes whole.
    act(() => titleProps().onChange(`${'a'.repeat(190)} ${mention} and more`));
    expect(markup()).toBe(`${'a'.repeat(190)} `);
    expect(plain()).toBe(`${'a'.repeat(190)} `);
  });
  it('a new mention that would pass 200 is refused', () => {
    render(<Title />); type(`${'a'.repeat(195)} @th`);
    const before = markup();
    act(() => titleProps().onChange(`${'a'.repeat(195)} ${mention}`));
    expect(markup()).toBe(before);
    expect(plain()).toBe(`${'a'.repeat(195)} @th`);
  });
});

describe('Brief 218 §2: long titles where they are shown', () => {
  const css = read('features/video-details/video-viewer.css');
  const rule = (selector: string) => css.split('\n').flatMap(line => line.split('}')).find(part => part.trim().startsWith(`${selector}{`)) ?? '';
  it('the teaser title holds two lines with an ellipsis', () => {
    const clamp = rule('.video-teaser .video-title-text');
    for (const declaration of ['display:-webkit-box', '-webkit-box-orient:vertical', '-webkit-line-clamp:2', 'overflow:hidden', 'overflow-wrap:break-word']) expect(clamp).toContain(declaration);
  });
  it('the feed size keeps the same clamp', () => {
    const feed = rule('.video-teaser-feed .video-title');
    expect(feed).toContain('font-size:15px');
    expect(css).not.toMatch(/\.video-teaser-feed \.video-title-text/);
  });
  it.each([['fullscreen', false], ['feed', true]])('the %s title is drawn inside the clamp and still opens About', (_name, feed) => {
    const open = vi.fn();
    const view = render(<VideoTeaser feed={feed as boolean} title={'A long title '.repeat(15).trim()} description="" hasMore={false} onOpen={open} />);
    const button = view.container.querySelector<HTMLElement>('.video-title')!;
    const text = button.querySelector('.video-title-text')!;
    expect(text.textContent).toBe('A long title '.repeat(15).trim());
    expect(button.childElementCount).toBe(1);
    fireEvent.click(text);
    expect(open).toHaveBeenCalledTimes(1);
  });
  it('the About sheet title has no clamp', () => {
    const heading = rule('.video-about h2');
    expect(heading).toContain('overflow-wrap:break-word');
    expect(heading).not.toMatch(/line-clamp|overflow:hidden|white-space:nowrap|text-overflow/);
    expect(read('features/video-details/VideoAboutSheet.tsx')).toContain("<h2>{details?.title || 'About this video'}</h2>");
  });
});
