import { MouseEvent, ReactNode } from 'react';
import { Link } from '@navikt/ds-react';

interface Props {
    aktivitetId?: string;
    className?: string;
    children: ReactNode;
}

function AktivitetLenke({ aktivitetId, className, children }: Props) {
    const aktivitetLenke = aktivitetId ? `/aktivitetsplan/aktivitet/vis/${aktivitetId}` : `/aktivitetsplan/`;

    const gaaTilAktivitet = (event: MouseEvent) => {
        event.preventDefault();
        window.history.pushState('', 'aktivitetsplan', aktivitetLenke);
        // window.history.replaceState({}, 'aktivitetsplan', aktivitetLenke);
        window.dispatchEvent(new CustomEvent('visAktivitet', { detail: aktivitetId }));
    };

    return (
        <Link href={aktivitetLenke} onClick={gaaTilAktivitet} className={className}>
            {children}
        </Link>
    );
}

export default AktivitetLenke;
