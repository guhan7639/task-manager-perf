
export const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE', 'BACKLOG'];
export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const getRandomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomDate = (start, end) => {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

export const generateMockTasks = (count = 1000) => {
    const tasks = [];
    const now = new Date();
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const threeMonthsLater = new Date(now.getFullYear(), now.getMonth() + 3, 1);

    for (let i = 1; i <= count; i++) {
        tasks.push({
            id: i,
            title: `Task Description ${i} - ${Math.random().toString(36).substring(7)}`,
            status: getRandomElement(STATUSES),
            priority: getRandomElement(PRIORITIES),
            createdAt: getRandomDate(oneMonthAgo, now).toISOString(),
            dueDate: getRandomDate(now, threeMonthsLater).toISOString(),
        });
    }
    return tasks;
};
