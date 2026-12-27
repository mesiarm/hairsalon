import {
    MDBBtn,
    MDBInput,
    MDBModal,
    MDBModalBody,
    MDBModalHeader,
} from "mdbreact";
import React from "react";

type LoginProps = {
    isOpen: boolean;
    handleClose: () => void,
    onLogin: (email: string) => void,
};

type LoginState = {
    email: string;
    password: string;
    error: string | null;
}

class Login extends React.Component<LoginProps, LoginState> {
    constructor(props: LoginProps) {
        super(props);

        this.state = {
            email: '',
            password: '',
            error: null,
        };
    }

    handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const {props: P, state: S} = this;

        const loginFormData = new FormData();
        loginFormData.append('email', S.email);
        loginFormData.append('password', S.password);


        fetch('/login', {
            method: 'POST',
            body: loginFormData,
        })
            .then(response => response.json().then(data => {
                if (response.ok) {
                    this.setState({email: '', password: '', error: null});
                    P.onLogin(data.email);
                } else {
                    this.setState({error: data.message});
                }
            }))
            .catch((error) => {
                console.error('Error:', error);
                this.setState({error: 'Prihlásenie zlyhalo, skúste to znova.'});
            });
    }

    render() {
        const {props: P, state: S} = this;
        return (
            <MDBModal isOpen={P.isOpen}
                      toggle={() => P.handleClose()}
                      size="md"
                      inline={false}
                      noClickableBodyWithoutBackdrop
                      overflowScroll
            >
                <MDBModalHeader toggle={() => P.handleClose()}>
                    Prihlásenie pre admina
                </MDBModalHeader>
                <MDBModalBody>
                    <form
                        onSubmit={(event: React.FormEvent<HTMLFormElement>) => this.handleSubmit(event)}
                    >
                        {S.error && <div className="alert alert-danger" role="alert">{S.error}</div>}
                        <div className="grey-text">
                            <MDBInput label="Zadajte email" icon="envelope" group type="email" validate required
                                      error="wrong"
                                      onChange={(event) => {
                                          const element = event.target as HTMLInputElement;
                                          this.setState({email: element.value});
                                      }}
                                      success="right"/>
                            <MDBInput label="Zadajte heslo" icon="lock" group type="password" required
                                      onChange={(event) => {
                                          const element = event.target as HTMLInputElement;
                                          this.setState({password: element.value});
                                      }}
                                      validate/>
                        </div>
                        <div className="text-center">
                            <MDBBtn type="submit">Prihlásiť sa</MDBBtn>
                        </div>
                    </form>
                </MDBModalBody>
            </MDBModal>
        );
    }
}

export default Login;