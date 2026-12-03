import { BodyShort, List, LocalAlert, VStack } from '@navikt/ds-react';
import BegrunnelseForm, { BegrunnelseValues } from '../begrunnelseform/begrunnelse-form';
import { useBrukerFnr } from '../../../store/app-store';
import { useModalStore } from '../../../store/modal-store';
import { stoppKvpOppfolging, useOppfolging } from '../../../api/veilarboppfolging';
import { PlanlagtMote, useVeilarbaktivitetData } from '../../../api/veilarbaktivitet';
import { toSimpleDateStr } from '../../../util/date-utils';
import { HttpError } from '../../../api/httpUtils';
import AktivitetLenke from '../../components/aktivitetlenke/aktivitetlenke';

function PlanlagteMoterVarsel({ moter, error }: { moter: PlanlagtMote[]; error?: HttpError }) {
    const sorterteMoter = moter
        .filter(mote => mote.kontorsperreEnhetId !== null)
        .toSorted((a, b) => {
            return a.fraDato.localeCompare(b.fraDato);
        });

    return (
        <>
            {sorterteMoter.length > 0 && (
                <LocalAlert status="warning">
                    <LocalAlert.Header>
                        <LocalAlert.Title as="h2">
                            {sorterteMoter.length === 1
                                ? 'Ikke ferdigstilt møte eller samtalereferat'
                                : 'Ikke ferdigstilte møter eller samtalereferater'}
                        </LocalAlert.Title>
                    </LocalAlert.Header>
                    <LocalAlert.Content>
                        <BodyShort>
                            Hvis KVP avsluttes, blir{' '}
                            {sorterteMoter.length === 1
                                ? 'det ikke ferdigstilte møtet eller referatet med følgende dato'
                                : 'de ikke ferdigstilte møtene eller referatene med følgende datoer'}{' '}
                            satt til avbrutt:
                        </BodyShort>
                        <List>
                            {sorterteMoter.map(mote => (
                                <List.Item key={mote.id}>
                                    <AktivitetLenke aktivitetId={mote.id}>
                                        {toSimpleDateStr(mote.fraDato)}
                                    </AktivitetLenke>
                                </List.Item>
                            ))}
                        </List>
                    </LocalAlert.Content>
                </LocalAlert>
            )}

            {error && (
                <LocalAlert status="warning">
                    <LocalAlert.Header>
                        <LocalAlert.Title as="h2">Feil ved innlasting av møter</LocalAlert.Title>
                    </LocalAlert.Header>
                    <LocalAlert.Content>
                        Vi fikk ikke sjekket om brukeren har ikke ferdigstilte møter eller referater. Hvis du avslutter
                        KVP, blir eventuelle ikke ferdigstilte møter eller referater satt til avbrutt.
                    </LocalAlert.Content>
                </LocalAlert>
            )}
        </>
    );
}

function StoppKvpPeriode() {
    const brukerFnr = useBrukerFnr();
    const { mutate: refreshOppfolging } = useOppfolging(brukerFnr);
    const { showStoppKvpPeriodeKvitteringModal, showSpinnerModal, showErrorModal } = useModalStore();
    const { aktiviteter, isLoading, error } = useVeilarbaktivitetData(brukerFnr);

    const planlagteMoter = !isLoading && !error ? (aktiviteter?.ikkeFerdigstilteMoterEllerReferater ?? []) : [];

    function stoppKvp({ begrunnelse }: BegrunnelseValues) {
        if (!brukerFnr) return;
        showSpinnerModal();

        stoppKvpOppfolging(brukerFnr, begrunnelse)
            .then(() => {
                refreshOppfolging().then(showStoppKvpPeriodeKvitteringModal).catch(showErrorModal);
            })
            .catch(showErrorModal);
    }

    return (
        <BegrunnelseForm
            initialValues={{ begrunnelse: '' }}
            handleSubmit={stoppKvp}
            tekstariaLabel="Begrunnelse:"
            tittel="Avslutt periode i Kvalifiseringsprogrammet (KVP)"
            infoTekst={
                <VStack gap="space-16">
                    <PlanlagteMoterVarsel moter={planlagteMoter} error={error} />
                    <BodyShort size="small">
                        KVP-perioden til brukeren er avsluttet. Veiledere i andre enheter har nå tilgang til dialoger,
                        aktiviteter og mål som er opprettet før og etter KVP-perioden.
                    </BodyShort>
                </VStack>
            }
            isLoading={false}
            maxLength={250}
        />
    );
}

export default StoppKvpPeriode;
