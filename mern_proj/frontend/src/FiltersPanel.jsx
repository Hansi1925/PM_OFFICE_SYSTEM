import * as React from 'react';
import {
  Box, Button, Drawer, useMediaQuery, Accordion, AccordionSummary, AccordionDetails,
  Typography, Divider
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TuneIcon from '@mui/icons-material/Tune';
import Dropdown from './Dropdown';
import Filter from './Filter';

export default function FiltersPanel(){
  const isDesktop = useMediaQuery('(min-width:1024px)');
  const [open, setOpen] = React.useState(false);

  const content = (
    <Box sx={{ p: 2, width: { xs: 310, sm: 360 } }}>
      <Typography variant="h6" sx={{ mb: 1 }}>Filters</Typography>
      <Divider sx={{ mb: 2 }} />
      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1">Quick Filters</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Dropdown />
        </AccordionDetails>
      </Accordion>
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1">Advanced</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Filter />
        </AccordionDetails>
      </Accordion>
    </Box>
  );

  if (isDesktop) {
    return <div className="card sticky">{content}</div>;
  }

  return (
    <>
      <Button
        fullWidth
        startIcon={<TuneIcon />}
        variant="outlined"
        onClick={() => setOpen(true)}
        sx={{ mb: 2 }}
      >
        Filters
      </Button>
      <Drawer anchor="left" open={open} onClose={() => setOpen(false)}>
        {content}
      </Drawer>
    </>
  );
}
