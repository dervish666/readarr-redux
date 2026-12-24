import { HTML5Backend } from 'react-dnd-html5-backend';
import {
  MouseTransition,
  MultiBackendOptions,
  TouchTransition,
} from 'react-dnd-multi-backend';
import { TouchBackend } from 'react-dnd-touch-backend';

// react-dnd-multi-backend 7 moved this pipeline to rdndmb-html5-to-touch, which
// needs the react-dnd 16 backends. The table options still use the decorator
// API that react-dnd 16 dropped, so build the pipeline from the 14.x backends.
const HTML5toTouch: MultiBackendOptions = {
  backends: [
    {
      id: 'html5',
      backend: HTML5Backend,
      transition: MouseTransition,
    },
    {
      id: 'touch',
      backend: TouchBackend,
      options: { enableMouseEvents: true },
      preview: true,
      transition: TouchTransition,
    },
  ],
};

export default HTML5toTouch;
