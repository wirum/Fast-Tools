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
    },

    {
        type: "time",
        name: "12-hour conversion",
        input: "14:30",
        targetFormat: "12",
        expected: "02:30 PM"
    },

    {
        type: "time",
        name: "midnight conversion",
        input: "00:15",
        targetFormat: "12",
        expected: "12:15 AM"
    },

    {
        type: "time",
        name: "noon conversion",
        input: "12:00",
        targetFormat: "12",
        expected: "12:00 PM"
    },

    {
        type: "time",
        name: "invalid 24-hour input",
        input: "25:00",
        targetFormat: "12",
        expected: "Invalid time format!"
    },

    {
        type: "time",
        name: "24-hour conversion",
        input: "02:30 PM",
        targetFormat: "24",
        expected: "14:30"
    },

    {
        type: "time",
        name: "AM conversion",
        input: "10 AM",
        targetFormat: "24",
        expected: "10:00"
    },

    {
        type: "time",
        name: "PM conversion",
        input: "10 PM",
        targetFormat: "24",
        expected: "22:00"
    },

    {
        type: "time",
        name: "AM without space",
        input: "10AM",
        targetFormat: "24",
        expected: "10:00"
    },

    {
        type: "time",
        name: "PM without space",
        input: "10PM",
        targetFormat: "24",
        expected: "22:00"
    },

    {
        type: "time",
        name: "multiple spaces",
        input: "10   AM",
        targetFormat: "24",
        expected: "10:00"
    },

    {
        type: "time",
        name: "midnight 12 AM",
        input: "12 AM",
        targetFormat: "24",
        expected: "00:00"
    },

    {
        type: "time",
        name: "noon 12 PM",
        input: "12 PM",
        targetFormat: "24",
        expected: "12:00"
    },

    {
        type: "timezone",
        name: "same timezone",
        input: "2026-01-15T12:00",
        fromTimezone: "America/Sao_Paulo",
        toTimezone: "America/Sao_Paulo",
        expected: "15/01/2026, 12:00"
    },

    {
        type: "timezone",
        name: "São Paulo to London",
        input: "2026-01-15T12:00",
        fromTimezone: "America/Sao_Paulo",
        toTimezone: "Europe/London",
        expected: "15/01/2026, 15:00"
    },

    {
        type: "timezone",
        name: "São Paulo to New York",
        input: "2026-01-15T12:00",
        fromTimezone: "America/Sao_Paulo",
        toTimezone: "America/New_York",
        expected: "15/01/2026, 10:00"
    }
];