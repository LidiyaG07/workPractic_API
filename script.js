class FetchApi {
    async get(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
            return await response.json()
        } catch (error) {
            console.error("Ошибка при гет запросе", error);
            throw error
        }
    }

    async post(url, data) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            })
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
            return await response.json()
        } catch (error) {
            console.error("Ошибка при пост запросе", error);
            throw error
        }
    }

    async patch(url, data) {
        try {
            const response = await fetch(url, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            })
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
            return await response.json()
        } catch (error) {
            console.error("Ошибка при патч запросе", error);
            throw error
        }
    }

    async delete(url) {
        try {
            const response = await fetch(url, {
                method: 'DELETE',
            })
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
            return {
                success: true,
                status: response.status
            }
        } catch (error) {
            console.error("Ошибка при удалении запросе", error);
            throw error
        }
    }
}

class XHRRequestApi {
    request(method, url, data = null) {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open(method, url, true);

            xhr.setRequestHeader('Content-Type', 'application/json');

            xhr.onreadystatechange = () => {
                if (xhr.readyState === 4) {
                    if (xhr.status >= 200 && xhr.status < 300) {
                        try {
                            const result = xhr.responseText ? JSON.parse(xhr.responseText) : {};
                            resolve(result);
                        } catch (e) {
                            reject(new Error('Не удалось распарсить ответ'));
                        }
                    } else {
                        reject(new Error(`HTTP error! status: ${xhr.status}`));
                    }
                }
            };

            xhr.onerror = () => {
                reject(new Error('Network error'));
            };

            xhr.send(data ? JSON.stringify(data) : null);
        });
    }

    async get(url) {
        try {
            return await this.request('GET', url);
        } catch (error) {
            console.error('Ошибка при GET запросе (XHR):', error);
            throw error;
        }
    }

    async post(url, data) {
        try {
            return await this.request('POST', url, data);
        } catch (error) {
            console.error('Ошибка при POST запросе (XHR):', error);
            throw error;
        }
    }

    async patch(url, data) {
        try {
            return await this.request('PATCH', url, data);
        } catch (error) {
            console.error('Ошибка при PATCH запросе (XHR):', error);
            throw error;
        }
    }

    async delete(url) {
        try {
            await this.request('DELETE', url);
            return { success: true };
        } catch (error) {
            console.error('Ошибка при DELETE запросе (XHR):', error);
            throw error;
        }
    }
}

class ApiController {
    #baseUrl = 'https://tasks-service-maks1394.amvera.io'

    constructor(api) {
        this.api = api
    }

    async getAllTasks() {
        const result = await this.api.get(`${this.#baseUrl}/tasks`)
        console.log("Все задачи: ", result);
        return result
    }

    async createTask(data) {
        const result = await this.api.post(`${this.#baseUrl}/tasks`, data)
        console.log('Создана задача: ', result);
        return result
    }

    async getTaskById(id) {
        const result = await this.api.get(`${this.#baseUrl}/tasks/${id}`)
        console.log("Задача: ", result);
        return result
    }

    async updateTask(data, id) {
        const result = await this.api.patch(`${this.#baseUrl}/tasks/${id}`, data)
        console.log('Обновлена задача: ', result);
        return result
    }

    async deleteTask(id) {
        const result = await this.api.delete(`${this.#baseUrl}/tasks/${id}`)
        console.log("Результат удаления: ", result);
        return result
    }
}

const fetchApi = new FetchApi()
const fetchController = new ApiController(fetchApi)
const xhrApi = new XHRRequestApi()
const xhrController = new ApiController(xhrApi)


async function runAll() {
    await fetchController.getAllTasks()

    const taskFetch = {
        "name": "Fetch задача",
        "info": "Описание задачи",
        "isImportant": false,
        "isCompleted": false
    }

    const taskForFetch = await fetchController.createTask(taskFetch)

    await fetchController.getTaskById(taskForFetch.id)
    taskForFetch.isCompleted = true
    await fetchController.updateTask(taskForFetch, taskForFetch.id)
    await fetchController.deleteTask(taskForFetch.id)

    await xhrController.getAllTasks()

    const taskXHR = {
        "name": "XHR задача",
        "info": "Описание задачи",
        "isImportant": false,
        "isCompleted": false
    }

    const task = await xhrController.createTask(taskXHR)

    await xhrController.getTaskById(task.id)
    task.isCompleted = true
    await xhrController.updateTask(task, task.id)
    await xhrController.deleteTask(task.id)
}

runAll()