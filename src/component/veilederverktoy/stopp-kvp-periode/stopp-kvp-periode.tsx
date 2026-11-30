import { BodyShort, LocalAlert, VStack } from '@navikt/ds-react';
import BegrunnelseForm, { BegrunnelseValues } from '../begrunnelseform/begrunnelse-form';
import { useBrukerFnr } from '../../../store/app-store';
import { useModalStore } from '../../../store/modal-store';
import { stoppKvpOppfolging, useOppfolging } from '../../../api/veilarboppfolging';
import { PlanlagtMote, useVeilarbaktivitetData } from '../../../api/veilarbaktivitet';
import { toSimpleDateStr } from '../../../util/date-utils';

function planlagteMoterTekst(moter: PlanlagtMote[]): string {
    const datoer = [...moter]
        .sort((a, b) => a.fraDato.localeCompare(b.fraDato))
        .map(mote => toSimpleDateStr(mote.fraDato));

    const datoerMedOg = datoer.length > 1 ? `${datoer.slice(0, -1).join(', ')} og ${datoer.slice(-1)}` : datoer[0];

    return moter.length === 1
        ? `Det er et planlagt møte ${datoerMedOg}. Hvis du avslutter KVP nå blir møtet satt til avbrutt.`
        : `Det er planlagte møter ${datoerMedOg}. Hvis du avslutter KVP blir møtene satt til avbrutt.`;
}

function StoppKvpPeriode() {
    const brukerFnr = useBrukerFnr();
    const { mutate: refreshOppfolging } = useOppfolging(brukerFnr);
    const { showStoppKvpPeriodeKvitteringModal, showSpinnerModal, showErrorModal } = useModalStore();
    const { aktiviteter, isLoading, error } = useVeilarbaktivitetData(brukerFnr);

    const planlagteMoter = !isLoading && !error ? (aktiviteter?.planlagteMoter ?? []) : [];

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
                    {planlagteMoter.length > 0 && (
                        <LocalAlert status="warning">
                            <LocalAlert.Header>
                                <LocalAlert.Title as="h2">
                                    {planlagteMoter.length === 1 ? 'Planlagt møte' : 'Planlagte møter'}
                                </LocalAlert.Title>
                            </LocalAlert.Header>
                            <LocalAlert.Content>{planlagteMoterTekst(planlagteMoter)}</LocalAlert.Content>
                        </LocalAlert>
                    )}
                    {error && (
                        <LocalAlert status="warning">
                            <LocalAlert.Header>
                                <LocalAlert.Title as="h2">Kunne ikke sjekke planlagte møter</LocalAlert.Title>
                            </LocalAlert.Header>
                            <LocalAlert.Content>
                                Vi fikk ikke sjekket om brukeren har planlagte møter. Hvis du avslutter KVP, blir
                                eventuelle planlagte møter satt til avbrutt.
                            </LocalAlert.Content>
                        </LocalAlert>
                    )}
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
