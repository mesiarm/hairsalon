import * as React from "react";
import {MDBBtn, MDBContainer, MDBIcon, MDBJumbotron} from "mdbreact";
import ReservationTable from "./ReservationTable";
import Login from './Login'

type HomeProps = {};

type HomeState = {
    loginOpen: boolean;
    userEmail: string | null;
};

class Home extends React.Component<HomeProps, HomeState> {
    constructor(props: any) {
        super(props);

        this.state = {
            loginOpen: false,
            userEmail: null,
        };
    }

    componentDidMount() {
        fetch('/login')
            .then(response => response.json())
            .then(data => this.setState({userEmail: data.email}))
            .catch(error => console.error('Error:', error));
    }

    logout() {
        fetch('/logout', {method: 'POST'})
            .then(() => this.setState({userEmail: null}))
            .catch(error => console.error('Error:', error));
    }

    render() {
        const {state: S} = this;
        return <MDBContainer>
            <MDBJumbotron>
                <MDBContainer>
                    <h2 className="display-4 text-center">Kaderníctvo Janka</h2>
                    <p className="lead text-center">Rezervujte si termín na styling vlasov.</p>
                </MDBContainer>
            </MDBJumbotron>
            <div className={'text-right'}>
                {S.userEmail
                    ? <React.Fragment>
                        <span className="mr-2">{S.userEmail}</span>
                        <MDBBtn color="blue" title="Odhlásiť sa" onClick={() => this.logout()}>
                            <MDBIcon icon="sign-out-alt"/> Odhlásiť sa
                        </MDBBtn>
                    </React.Fragment>
                    : <MDBBtn size="lg" color="blue" title="Prihlásenie pre admina"
                              onClick={() => this.setState({loginOpen: true})}>
                        <MDBIcon icon="user" className="mr-2"/> Admin
                    </MDBBtn>
                }
            </div>
            {/* new key = reload, so contact details follow the login state */}
            <ReservationTable key={S.userEmail ?? 'anonymous'}/>
            <Login isOpen={S.loginOpen}
                   handleClose={() => this.setState({loginOpen: false})}
                   onLogin={(userEmail: string) => this.setState({userEmail, loginOpen: false})}/>
        </MDBContainer>
    }
}

export default Home;