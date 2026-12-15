import { Alert, BodyShort } from '@navikt/ds-react';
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
            <div className="flex flex-col gap-2">
                {(harUbehandledeDialoger ||
                    harAapOgInnvilgetUforetrygd ||
                    erSykmeldtUtenArbeidsgiverOgInnvilgetUforetrygd) && (
                    <Alert variant="warning" size="small">
                        Du kan avslutte oppfølgingsperioden selv om:
                        <ul className="text-left list-disc my-2 pl-6">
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
            </div>
        </>
    );
}
