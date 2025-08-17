import React from 'react';
import './App.css';
import { Container, Box } from '@mui/material';
import Appbar from './Appbar';
import Dropdown from './Dropdown.js';
import Filter from './Filter.js';
import Details from './Details.js';
import Application from './Application.js'; // whatever shows “Showing 125 results”

export default function App() {
  return (
    <div className="app-wrapper">
      <Appbar />

      {/* Option A: MUI Container */}
      {/* <Container maxWidth="xl" sx={{ py: 2 }}>
      <Results />
      </Container> */}

      {/* Option B: Plain div with our CSS (if you prefer) */}
      <div className="app-content">
        <Application />
      </div>
    </div>
  );
}


// import './App.css';
// import Appbar from './Appbar';
// import Dropdown from './Dropdown';
// import Filter from './Filter';
// import Details from './Details';

// function App() {
//   return (
//     <div>
//       <div className="App">
//         <Appbar />
//       </div>
//         <Dropdown />
//         <Filter/>
//         <Details/>
//       </div>
    
//   );
// }



// export default App;

