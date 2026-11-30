import { ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import StoppKvpPeriode from './stopp-kvp-periode';
import { PlanlagtMote } from '../../../api/veilarbaktivitet';

const mocks = vi.hoisted(() => ({
    aktivitetData: {
        aktiviteter: undefined as undefined | { planlagteMoter: PlanlagtMote[] | undefined },
        isLoading: false,
        error: undefined as undefined | Error
    },
    hideModal: vi.fn()
}));

vi.mock('../../../api/veilarbaktivitet', () => ({
    useVeilarbaktivitetData: () => mocks.aktivitetData
}));

vi.mock('../../../api/veilarboppfolging', () => ({
    useOppfolging: () => ({ mutate: vi.fn() }),
    stoppKvpOppfolging: vi.fn()
}));

vi.mock('../../../store/app-store', () => ({
    useBrukerFnr: () => '123'
}));

vi.mock('../../../store/modal-store', () => ({
    useModalStore: () => ({
        showStoppKvpPeriodeKvitteringModal: vi.fn(),
        showSpinnerModal: vi.fn(),
        showErrorModal: vi.fn(),
        hideModal: mocks.hideModal
    })
}));

vi.mock('../begrunnelseform/begrunnelse-form', () => ({
    default: ({ infoTekst }: { infoTekst: ReactNode }) => <div>{infoTekst}</div>
}));

const ETT_MOTE_TEKST = 'Hvis KVP avsluttes, blir det planlagte møtet med følgende dato satt til avbrutt:';
const FLERE_MOTER_TEKST = 'Hvis KVP avsluttes, blir de planlagte møtene med følgende datoer satt til avbrutt:';
const FEIL_TEKST =
    'Vi fikk ikke sjekket om brukeren har planlagte møter. Hvis du avslutter KVP, blir eventuelle planlagte møter satt til avbrutt.';

function settAktivitetData(data: Partial<typeof mocks.aktivitetData>) {
    mocks.aktivitetData = { aktiviteter: undefined, isLoading: false, error: undefined, ...data };
}

describe('StoppKvpPeriode', () => {
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    beforeEach(() => {
        settAktivitetData({});
        mocks.hideModal.mockClear();
    });

    it('viser ikke advarsel når det ikke finnes planlagte møter', () => {
        settAktivitetData({ aktiviteter: { planlagteMoter: [] } });
        render(<StoppKvpPeriode />);

        expect(screen.queryByText(/planlagt møte/i)).toBeNull();
        expect(screen.queryByText(/Planlagte møter/i)).toBeNull();
    });

    it('viser advarsel med dato når det finnes ett planlagt møte', () => {
        settAktivitetData({ aktiviteter: { planlagteMoter: [{ id: '123456789', fraDato: '2026-12-03T10:00:00' }] } });
        render(<StoppKvpPeriode />);

        expect(screen.getByText('Planlagt møte')).toBeTruthy();
        expect(screen.getByText(ETT_MOTE_TEKST)).toBeTruthy();
        expect(screen.getByRole('link', { name: '03.12.2026' }).getAttribute('href')).toBe(
            '/aktivitetsplan/aktivitet/vis/123456789'
        );
    });

    it('navigerer til aktiviteten og lukker modalen uten å laste siden på nytt når en møtedato klikkes', () => {
        settAktivitetData({ aktiviteter: { planlagteMoter: [{ id: '123456789', fraDato: '2026-12-03T10:00:00' }] } });
        const replaceState = vi.spyOn(window.history, 'replaceState');
        const visAktivitetsplan = vi.fn();
        window.addEventListener('visAktivitetsplan', visAktivitetsplan);
        render(<StoppKvpPeriode />);

        const ikkeAvbrutt = fireEvent.click(screen.getByRole('link', { name: '03.12.2026' }));
        window.removeEventListener('visAktivitetsplan', visAktivitetsplan);

        expect(ikkeAvbrutt).toBe(false);
        expect(replaceState).toHaveBeenCalledWith({}, 'aktivitetsplan', '/aktivitetsplan/aktivitet/vis/123456789');
        expect(visAktivitetsplan).toHaveBeenCalledTimes(1);
        expect((visAktivitetsplan.mock.calls[0][0] as CustomEvent).detail).toBe('123456789');
        expect(mocks.hideModal).toHaveBeenCalledTimes(1);
    });

    it('viser advarsel med sorterte datoer når det finnes flere planlagte møter', () => {
        settAktivitetData({
            aktiviteter: {
                planlagteMoter: [
                    { id: '123456789', fraDato: '2026-12-03T10:00:00' },
                    { id: '987654321', fraDato: '2026-12-01T09:00:00' }
                ]
            }
        });
        render(<StoppKvpPeriode />);

        expect(screen.getByText('Planlagte møter')).toBeTruthy();
        expect(screen.getByText(FLERE_MOTER_TEKST)).toBeTruthy();
        const lenker = screen.getAllByRole('link');
        expect(lenker.map(lenke => lenke.textContent)).toEqual(['01.12.2026', '03.12.2026']);
        expect(lenker.map(lenke => lenke.getAttribute('href'))).toEqual([
            '/aktivitetsplan/aktivitet/vis/987654321',
            '/aktivitetsplan/aktivitet/vis/123456789'
        ]);
    });

    it('viser ikke advarsel mens aktivitetsdata lastes', () => {
        settAktivitetData({
            aktiviteter: { planlagteMoter: [{ id: '123456789', fraDato: '2026-12-03T10:00:00' }] },
            isLoading: true
        });
        render(<StoppKvpPeriode />);

        expect(screen.queryByText(/planlagt møte/i)).toBeNull();
        expect(screen.queryByText(/Planlagte møter/i)).toBeNull();
    });

    it('viser feilmelding i stedet for møteadvarsel når henting av aktivitetsdata feiler', () => {
        settAktivitetData({
            aktiviteter: { planlagteMoter: [{ id: '1', fraDato: '2026-12-03T10:00:00' }] },
            error: new Error('feil')
        });
        render(<StoppKvpPeriode />);

        expect(screen.getByText('Feil ved innlasting av møter')).toBeTruthy();
        expect(screen.getByText(FEIL_TEKST)).toBeTruthy();
        expect(screen.queryByText(ETT_MOTE_TEKST)).toBeNull();
        expect(screen.queryByRole('link')).toBeNull();
    });
});
