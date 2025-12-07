template PolicyCheck(nRecipients, nTokens) {
    signal input amount;
    signal input daily_limit;
    signal input recipient_idx;
    signal input token_idx;
    signal input last_time;
    signal input now_time;
    signal input interval;

    component limit = LessThan(32);
    limit.in[0] <== amount;
    limit.in[1] <== daily_limit;

    signal freq_ok;
    freq_ok <== now_time - last_time;

    signal interval_ok;
    interval_ok <== freq_ok - interval;

    signal recipient_ok;
    recipient_ok <== recipient_idx;

    signal token_ok;
    token_ok <== token_idx;

    signal valid;
    valid <== limit.out * (interval_ok >= 0) * (recipient_ok >= 0) * (token_ok >= 0);

    signal output out;
    out <== valid;
}

component main = PolicyCheck(8,8);
