import { Alert, BodyShort, VStack } from '@navikt/ds-react';
import { useHarUtkast } from '../../../../api/veilarbvedtaksstotte';

interface Props {
    harUtkast: ReturnType<typeof useHarUtkast>['data'];
    harUbehandledeDialoger: boolean;
    harAapOgInnvilgetUforetrygd: boolean;
    erSykmeldtUtenArbeidsgiverOgInnvilgetUforetrygd: boolean;
}

export function AvsluttOppfolgingInfoText({
    harUtkast,
    harUbehandledeDialoger,
    harAapOgInnvilgetUforetrygd,
    erSykmeldtUtenArbeidsgiverOgInnvilgetUforetrygd
}: Props) {
    const avslutningstekst =
        'Her avslutter du brukerens oppfølgingsperiode og legger inn en kort begrunnelse om hvorfor.';

    return (
        <>
            <BodyShort size="small" spacing={true}>
                {avslutningstekst}
            </BodyShort>
            <VStack gap="space-8">
                {(harUbehandledeDialoger ||
                    harAapOgInnvilgetUforetrygd ||
                    erSykmeldtUtenArbeidsgiverOgInnvilgetUforetrygd) && (
                    <Alert variant="warning" size="small">
                        Du kan avslutte oppfølgingsperioden selv om:
                        <ul className="text-left list-[initial] my-(--ax-space-8) pl-(--ax-space-24)">
                            {harUbehandledeDialoger && <li>Brukeren har ubehandlede dialoger</li>}
                            {harAapOgInnvilgetUforetrygd && (
                                <li>Brukeren har AAP, men har fått innvilget uføretrygd</li>
                            )}
                            {erSykmeldtUtenArbeidsgiverOgInnvilgetUforetrygd && (
                                <li>Brukeren er sykmeldt uten arbeidsgiver, men har fått innvilget uføretrygd</li>
                            )}
                        </ul>
                    </Alert>
                )}
                {harUtkast?.data && (
                    <Alert variant="warning" size="small">
                        Utkast til oppfølgingsvedtak vil bli slettet
                    </Alert>
                )}
            </VStack>
        </>
    );
}
