import { Injectable, NgZone } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, Subject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class WebSocketService {
    private socket: Socket;
    private statusUpdate$ = new Subject<any>();
    public statusUpdate = this.statusUpdate$.asObservable();

    constructor(private zone: NgZone) {
        this.socket = io('http://localhost:3000');

        this.socket.on('connect', () => {
            console.log('Socket.IO connected successfully!');
        });

        this.socket.on('connect_error', (error) => {
            console.error('Socket.IO connection error:', error);
        });

        this.socket.on('status-update', (data) => {
            console.log(`Service received event [status-update]:`, data);
            this.zone.run(() => {
                this.statusUpdate$.next(data);
            });
        });
    }

    public disconnect() {
        if (this.socket) {
            this.socket.disconnect();
        }
    }
}
