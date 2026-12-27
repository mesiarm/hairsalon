import * as React from "react";
import {MDBBtn, MDBTable, MDBTableBody, MDBTableHead} from "mdbreact";
import AddReservationForm from "./AddReservationForm";
import {getFromLocalStorage} from "../utils";

type ReservationTableProps = {};

type ReservationTableState = {
    error: string | null,
    isLoaded: boolean,
    days: Day[],
    intervals: Interval[],
    reservations: Reservation[],
    addModalOpen: boolean,
    selectedInterval: Interval | null,
    selectedDay: Day | null,
};

class ReservationTable extends React.Component<ReservationTableProps, ReservationTableState> {
    constructor(props: ReservationTableProps) {
        super(props);
        this.state = {
            error: null,
            isLoaded: false,
            days: [],
            intervals: [],
            reservations: [],
            addModalOpen: false,
            selectedDay: null,
            selectedInterval: null
        };
    }

    componentDidMount() {
        Promise.all([
            fetch("/reservations").then(res => res.json()),
            fetch("/days").then(res => res.json()),
            fetch("/intervals").then(res => res.json())
        ])
            .then(([reservationsData, daysData, intervalsData]) => {
                this.setState({
                    isLoaded: true,
                    reservations: reservationsData,
                    days: daysData,
                    intervals: intervalsData,
                });
            })
            .catch((error) => this.setState({isLoaded: true, error: 'Rezervácie sa nepodarilo načítať.'}))
    }

    reload() {
        return fetch("/reservations")
            .then(res => res.json())
            .then(data => this.setState({reservations: data}));
    }

    changeStatus(reservation: Reservation, action: 'confirm' | 'reject') {
        if (action === 'reject' && !window.confirm('Naozaj zamietnuť túto rezerváciu?')) {
            return;
        }
        fetch(`/reservations/${reservation.id}/${action}`, {method: 'POST'})
            .then(response => response.ok
                ? this.setState({error: null})
                : response.json().then(data => this.setState({error: data.message})))
            .then(() => this.reload())
            .catch((error) => this.setState({error: error.message}));
    }

    render() {
        const {state: S} = this;
        return (
            <React.Fragment>
                {S.error && <div className="alert alert-danger" role="alert">{S.error}</div>}
                <MDBTable striped hover responsive>
                    <MDBTableHead>
                        <tr>
                            <th>#</th>
                            {S.intervals.map(interval =>
                                <th
                                    key={interval.id}
                                >
                                    {interval.fromTime}-{interval.toTime}
                                </th>
                            )}
                        </tr>
                    </MDBTableHead>
                    <MDBTableBody>
                        {
                            S.days.map(day => (
                                <tr key={day.id}>
                                    <td>{day.name}</td>
                                    {S.intervals.map(interval => {
                                            const inTerm = S.reservations.filter(r =>
                                                r.timeInterval.id == interval.id && r.day.id == day.id
                                            );
                                            // a rejected reservation does not block the term
                                            const reservation = inTerm.find(r => r.status !== 'rejected');
                                            const reserved = reservation !== undefined;
                                            const yourIds = getFromLocalStorage('reservations')
                                                .map((r: LocalReservation) => r.reservation_id);
                                            const youReserved = reserved && yourIds.includes(reservation!.id);
                                            const youRejected = !reserved && inTerm.some(r => yourIds.includes(r.id));
                                            const confirmed = reservation?.status === 'confirmed';

                                            let color = 'success-color';
                                            let text = youRejected ? 'Voľné (vašu rezerváciu sme zamietli)' : 'Voľné';
                                            if (youReserved) {
                                                color = 'warning-color';
                                                text = confirmed ? 'Vaša rezervácia je potvrdená' : 'Vaša rezervácia čaká na potvrdenie';
                                            } else if (reserved) {
                                                color = reservation!.fullName && !confirmed ? 'warning-color' : 'danger-color';
                                                text = 'Obsadené';
                                            }
                                            return <td
                                                style={!reserved ? {cursor: 'pointer'} : {}}
                                                key={interval.id}
                                                className={color}
                                                onClick={() => {
                                                    if (!reserved) {
                                                        this.setState({
                                                            addModalOpen: true,
                                                            selectedInterval: interval,
                                                            selectedDay: day,
                                                        });
                                                    }
                                                }}
                                            >
                                                {reservation?.fullName
                                                    ? <div title={reservation.note ?? ''}>
                                                        <strong>{reservation.fullName}</strong><br/>
                                                        {reservation.phone}<br/>
                                                        <small>{confirmed ? 'Potvrdená' : 'Čaká na potvrdenie'}</small>
                                                        <div>
                                                            {!confirmed && <MDBBtn size="sm" color="success"
                                                                onClick={() => this.changeStatus(reservation, 'confirm')}>
                                                                Potvrdiť
                                                            </MDBBtn>}
                                                            <MDBBtn size="sm" color="elegant"
                                                                onClick={() => this.changeStatus(reservation, 'reject')}>
                                                                Zamietnuť
                                                            </MDBBtn>
                                                        </div>
                                                    </div>
                                                    : text}
                                            </td>;
                                        }
                                    )}
                                </tr>
                            ))
                        }
                    </MDBTableBody>
                </MDBTable>

                <AddReservationForm
                    open={S.addModalOpen}
                    onClose={() => {
                        this.setState({
                            addModalOpen: false,
                            selectedInterval: null,
                            selectedDay: null,
                        });
                    }}
                    afterSave={() => {
                        fetch("/reservations")
                            .then(res => res.json())
                            .then(data => {
                                this.setState({
                                    reservations: data,
                                    addModalOpen: false,
                                    selectedInterval: null,
                                    selectedDay: null,
                                })
                            })
                    }}
                    day={S.selectedDay}
                    interval={S.selectedInterval}
                />
            </React.Fragment>
        )
    }
}

export default ReservationTable;