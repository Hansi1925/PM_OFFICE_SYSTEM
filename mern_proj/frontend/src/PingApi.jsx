import React from 'react';
import api from './api/client';
import { Alert, CircularProgress, Box } from '@mui/material';

export default function PingApi(){
  const [state, setState] = React.useState({loading:true, ok:false, error:null});
  React.useEffect(()=>{
    api.get('/health').then(res=>{
      setState({loading:false, ok:res.data?.ok===true, error:null});
    }).catch(err=>{
      setState({loading:false, ok:false, error: err?.message || 'Failed'});
    })
  },[]);
  if(state.loading) return <Box sx={{display:'flex',alignItems:'center',gap:1}}><CircularProgress size={18}/> <span>Checking API…</span></Box>;
  if(state.ok) return <Alert severity="success">Backend API is reachable.</Alert>;
  return <Alert severity="error">Backend API unreachable: {String(state.error)}</Alert>;
}
