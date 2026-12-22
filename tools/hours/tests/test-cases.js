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
    },

    {
        name: "basic subtraction",
        firstTime: "05:30",
        secondTime: "02:45",
        operation: "subtract",
        expected: "02:45"
    },

    {
        name: "negative subtraction",
        firstTime: "02:15",
        secondTime: "08:30",
        operation: "subtract",
        expected: "-06:15"
    },

    {
        name: "zero subtraction",
        firstTime: "10:00",
        secondTime: "10:00",
        operation: "subtract",
        expected: "00:00"
    },

    {
        name: "addition with operation selector",
        firstTime: "05:30",
        secondTime: "02:45",
        operation: "add",
        expected: "08:15"
    }
];