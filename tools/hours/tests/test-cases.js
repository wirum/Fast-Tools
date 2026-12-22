export const tests = [
    {
        name: "basic addition",
        firstTime: "01:00",
        secondTime: "02:00",
        expected: "03:00"
    },

    {
        name: "minute carry",
        firstTime: "01:40",
        secondTime: "00:30",
        expected: "02:10"
    },

    {
        name: "hour carry",
        firstTime: "10:00",
        secondTime: "15:00",
        expected: "25:00"
    },

    {
        name: "zero addition",
        firstTime: "00:00",
        secondTime: "00:00",
        expected: "00:00"
    },

    {
        name: "invalid minutes",
        firstTime: "01:60",
        secondTime: "02:00",
        expected: "Invalid time format!"
    },

    {
        name: "invalid format",
        firstTime: "1h30",
        secondTime: "02:00",
        expected: "Invalid time format!"
    }
];