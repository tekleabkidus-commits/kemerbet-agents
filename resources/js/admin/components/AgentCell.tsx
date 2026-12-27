import { pad } from '@/format';

export default function AgentCell({ number, username }: { number: number; username: string }) {
    return (
        <div className="cell-agent">
            <div className="avatar" aria-hidden="true">{pad(number)}</div>
            <div className="info">
                <div className="name">Agent {number}</div>
                <div className="username">@{username}</div>
            </div>
        </div>
    );
}
