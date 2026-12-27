import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface TabItem<T extends string> {
    id: T;
    label: string;
}

/** Tab stored in the URL (?tab=), so links and the back button work. */
export function useTab<T extends string>(items: ReadonlyArray<TabItem<T>>): T {
    const [params] = useSearchParams();
    return items.find((t) => t.id === params.get('tab'))?.id ?? items[0].id;
}

/** `keep` lists the URL filters that stay when switching tabs. */
export function Tabs<T extends string>({ items, active, keep = [] }: {
    items: ReadonlyArray<TabItem<T>>;
    active: T;
    keep?: string[];
}) {
    const [params, setParams] = useSearchParams();
    const activeRef = useRef<HTMLButtonElement>(null);

    // On a phone the open tab may be off to the side.
    useEffect(() => {
        activeRef.current?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
    }, [active]);

    function select(id: T) {
        const next = new URLSearchParams({ tab: id });
        keep.forEach((key) => {
            const value = params.get(key);
            if (value) next.set(key, value);
        });
        setParams(next);
    }

    return (
        <div className="tabs" role="tablist">
            {items.map((t) => (
                <button
                    key={t.id}
                    ref={t.id === active ? activeRef : undefined}
                    type="button"
                    role="tab"
                    aria-selected={t.id === active}
                    className={`tab${t.id === active ? ' is-active' : ''}`}
                    onClick={() => select(t.id)}
                >
                    {t.label}
                </button>
            ))}
        </div>
    );
}
