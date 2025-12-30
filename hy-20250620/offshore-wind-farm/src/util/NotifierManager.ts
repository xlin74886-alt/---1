class NotifierManager {
    private eventMap: any;

    constructor() {
        this.eventMap ={};
    }

    add(key: string, func: Function, score?: any, first?: boolean) {
        let notify = this.eventMap[key];
        if (!notify) notify = this.eventMap[key] = new ht.Notifier();

        notify.add(func, score, first);
    }

    remove(key: string, func: Function, score?: any) {
        const notify = this.eventMap[key];
        if (!notify) return;

        notify.remove(func, score);
    }

    fire(key: string, e: any) {
        const notify = this.eventMap[key];
        if (!notify) return;

        notify.fire(e);
    }
}

const event = new NotifierManager();
export default event;
