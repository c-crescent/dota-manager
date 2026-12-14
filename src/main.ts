import './ui/theme.css';
import { mountApp } from './ui/app';
import { Store } from './ui/store';

const root = document.getElementById('app');
if (!root) throw new Error('Missing #app');
mountApp(root, new Store());
