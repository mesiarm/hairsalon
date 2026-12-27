import {MDBBtn, MDBInput, MDBModal, MDBModalBody, MDBModalHeader} from "mdbreact";
import * as React from "react";
import {storeInLocalStorage} from '../utils';

type AddReservationFormProps = {
    open: boolean,
    onClose: () => void,
    afterSave: () => void,
    day: Day | null,
    interval: Interval | null,
};
type AddReservationFormState = {
    fullName: string,
    phone: string,
    note: string,
    error: string | null,
};

class AddReservationForm extends React.Component<AddReservationFormProps, AddReservationFormState> {
    constructor(props: AddReservationFormProps) {
        super(props);

        this.state = {
            fullName: '',
            phone: '',
            note: '',
            error: null,
        };
    }

    submitHandler(event: any) {
        event.preventDefault();
        const {props: P, state: S} = this;
        const formData = new FormData();
        formData.append('name', S.fullName);
        formData.append('phone', S.phone);
        formData.append('note', S.note);
        formData.append('interval_id', P.interval ? P.interval.id.toString() : '')
        formData.append('day_id', P.day ? P.day.id.toString() : '')
        const localReservation: LocalReservation = {
            'interval_id': P.interval ? P.interval.id : -1,
            'day_id': P.day ? P.day.id : -1,
        };
        fetch('/reservations', {
            method: 'POST',
            body: formData,
        })
            .then(response => response.json().then(data => {
                if (response.ok) {
                    storeInLocalStorage('reservations', {...localReservation, reservation_id: data.id});
                    this.setState({fullName: '', phone: '', note: '', error: null});
                    P.afterSave();
                } else {
                    this.setState({error: data.message});
                }
            }))
            .catch((error) => {
                console.error('Error:', error);
                this.setState({error: 'Rezerváciu sa nepodarilo uložiť, skúste to znova.'});
            });
    }

    close() {
        this.setState({error: null});
        this.props.onClose();
    }

    render() {
        const {props: P, state: S} = this;
        return (
            <MDBModal
                isOpen={P.open}
                inline={false}
                toggle={() => this.close()}
                overflowScroll
                noClickableBodyWithoutBackdrop={true}
            >
                <MDBModalHeader>Rezervovať na termín</MDBModalHeader>
                <MDBModalHeader titleClass={'h6'}>
                    {P.day?.name} {P.interval?.fromTime}-{P.interval?.toTime}
                </MDBModalHeader>
                <MDBModalBody>
                    {S.error && <div className="alert alert-danger" role="alert">{S.error}</div>}
                    <form onSubmit={(event: React.FormEvent<HTMLFormElement>) => this.submitHandler(event)}>
                        <MDBInput
                            label="Meno a priezvisko"
                            icon="user"
                            maxLength="50"
                            type="text"
                            validate={true}
                            error="wrong"
                            success="right"
                            onChange={(event) => {
                                const element = event.target as HTMLInputElement;
                                this.setState({fullName: element.value});
                            }}
                            required
                        />
                        <MDBInput
                            label="Telefón"
                            icon="phone"
                            maxLength="15"
                            group
                            type="tel"
                            validate
                            error="wrong"
                            success="right"
                            onChange={(event) => {
                                const element = event.target as HTMLInputElement;
                                this.setState({phone: element.value});
                            }}
                            required
                        />
                        <MDBInput
                            type="textarea"
                            rows="2"
                            label="Poznámka"
                            onChange={(event) => {
                                const element = event.target as HTMLInputElement;
                                this.setState({note: element.value});
                            }}
                            icon="pencil-alt"
                            maxLength="255"
                        />
                        <MDBBtn color="primary" type="submit">Uložiť rezerváciu</MDBBtn>
                        <MDBBtn color="secondary" onClick={() => this.close()}>
                            Zavrieť
                        </MDBBtn>
                    </form>
                </MDBModalBody>
            </MDBModal>
        );
    }
}

export default AddReservationForm;