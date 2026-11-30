import { MouseEvent, ReactNode } from 'react';
import { Link } from '@navikt/ds-react';
import { useModalStore } from '../../../store/modal-store';

interface AktivitetLenkeProps {
    aktivitetId?: string;
    className?: string;
    children: ReactNode;
}

function AktivitetLenke({ aktivitetId, className, children }: AktivitetLenkeProps) {
    const { hideModal } = useModalStore();
    const aktivitetLenke = aktivitetId ? `/aktivitetsplan/aktivitet/vis/${aktivitetId}` : `/aktivitetsplan/`;

    const gaaTilAktivitet = (event: MouseEvent) => {
        event.preventDefault();
        window.history.replaceState({}, 'aktivitetsplan', aktivitetLenke);
        window.dispatchEvent(new CustomEvent('visAktivitetsplan', { detail: aktivitetId }));
        hideModal();
    };

    return (
        <Link href={aktivitetLenke} onClick={gaaTilAktivitet} className={className}>
            {children}
        </Link>
    );
}

export default AktivitetLenke;
