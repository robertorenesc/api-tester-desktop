import type { AppData } from '../../src/types/storage'
import { MOCK_URL } from './mock-server'

/** A realistic workspace used by specs (and screenshots) that need existing data. */
export const demoWorkspace: AppData = {
    collections: [
        {
            name: 'Users API',
            requests: [
                {
                    title: 'List users',
                    method: 'GET',
                    url: `${MOCK_URL}/api/users`,
                    headers: { Accept: 'application/json' },
                    parameters: {},
                    body: '',
                },
                {
                    title: 'Get user by id',
                    method: 'GET',
                    url: `${MOCK_URL}/api/users/:id`,
                    headers: {},
                    parameters: {},
                    pathParameters: { id: '2' },
                    body: '',
                },
                {
                    title: 'Create user',
                    method: 'POST',
                    url: `${MOCK_URL}/api/users`,
                    headers: { 'Content-Type': 'application/json' },
                    parameters: {},
                    body: '{\n  "name": "Katherine Johnson",\n  "email": "katherine@example.com"\n}',
                },
                {
                    title: 'Delete user',
                    method: 'DELETE',
                    url: `${MOCK_URL}/api/echo`,
                    headers: {},
                    parameters: {},
                    body: '',
                },
            ],
        },
        {
            name: 'Diagnostics',
            requests: [
                {
                    title: 'Echo',
                    method: 'PUT',
                    url: `${MOCK_URL}/api/echo?verbose=true`,
                    headers: {},
                    parameters: { verbose: 'true' },
                    body: '',
                },
            ],
        },
    ],
    environments: [
        { name: 'Local', variables: { baseUrl: MOCK_URL, token: 'local-dev-token' } },
        { name: 'Staging', variables: { baseUrl: 'https://staging.example.com', token: 'staging-token' } },
    ],
}
