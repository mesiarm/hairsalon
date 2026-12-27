type Day = {
    id: number,
    name: string,
}

type Interval = {
    id: number,
    fromTime: string,
    toTime: string,
};

type Reservation = {
    id: number,
    timeInterval: Interval,
    day: Day,
    status: 'pending' | 'confirmed' | 'rejected',
    // contact details are sent only to a logged in user
    fullName?: string,
    phone?: string,
    note?: string | null,
}

type LocalReservation = {
    interval_id: number;
    day_id: number;
    reservation_id?: number;
}
