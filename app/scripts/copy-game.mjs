// The app ships the same index.html as the website, unchanged.
import {copyFile,mkdir,rm} from 'node:fs/promises';

const game=new URL('../../index.html',import.meta.url),www=new URL('../www/',import.meta.url);
await rm(www,{recursive:true,force:true});
await mkdir(www);
await copyFile(game,new URL('index.html',www));
